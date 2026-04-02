import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import type { StorageAdapter } from '../storage/interface.js';

const MODEL = 'claude-sonnet-4-6';

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');
  return new Anthropic({ apiKey });
}

export function createAiRoutes(storage: StorageAdapter): Router {
  const router = Router();

  /**
   * POST /api/ai/analyze-task
   * Body: { taskId: string }
   * Streams analysis: risks, priority suggestion, subtask breakdown
   */
  router.post('/analyze-task', async (req, res) => {
    const { taskId } = req.body;
    if (!taskId) return res.status(400).json({ error: 'taskId is required' });

    const task = await storage.getTask(taskId);
    if (!task) return res.status(404).json({ error: `Task '${taskId}' not found` });

    // Gather context: related tasks, epics, components
    const [allTasks, epics, components] = await Promise.all([
      storage.getTasks(),
      storage.getEpics(),
      storage.getComponents(),
    ]);

    const relatedEpic = task.epic ? epics.find((e) => e.id === task.epic) : null;
    const relatedComponent = task.component ? components.find((c) => c.id === task.component) : null;
    const blockedByTasks = (task.blocked_by ?? [])
      .map((id) => allTasks.find((t) => t.id === id))
      .filter(Boolean);

    const prompt = `你是一位資深軟體工程師，正在分析以下任務：

## 任務資訊
- ID: ${task.id}
- 標題: ${task.title}
- 類型: ${task.type}
- 狀態: ${task.status}
- 優先級: ${task.priority}
- 負責人: ${task.assignee ?? '未指派'}
- Sprint: ${task.sprint ?? '未排入'}
${relatedEpic ? `- Epic: ${relatedEpic.title}` : ''}
${relatedComponent ? `- 元件: ${relatedComponent.name} (${relatedComponent.status})` : ''}
${blockedByTasks.length > 0 ? `- 被阻擋: ${blockedByTasks.map((t) => `${t!.id} ${t!.title}`).join(', ')}` : ''}

## 任務描述
${task.body || '(無描述)'}

請以 JSON 格式回覆，包含以下欄位：
{
  "risks": ["風險1", "風險2"],
  "suggestedPriority": "critical|high|medium|low",
  "priorityReason": "建議原因",
  "subtasks": [
    { "title": "子任務標題", "type": "task|subtask", "estimate": 數字 }
  ],
  "notes": "整體建議備註（1-2句）"
}

回覆僅包含 JSON，不要其他文字。`;

    try {
      const client = getClient();

      // Set SSE headers for streaming
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const stream = await client.messages.stream({
        model: MODEL,
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      });

      let fullText = '';
      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          fullText += event.delta.text;
          res.write(`data: ${JSON.stringify({ chunk: event.delta.text })}\n\n`);
        }
      }

      // Send final parsed result
      try {
        const parsed = JSON.parse(fullText);
        res.write(`data: ${JSON.stringify({ done: true, result: parsed })}\n\n`);
      } catch {
        res.write(`data: ${JSON.stringify({ done: true, raw: fullText })}\n\n`);
      }

      res.end();
    } catch (err) {
      const msg = (err as Error).message;
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
      }
    }
  });

  /**
   * POST /api/ai/triage
   * Body: { taskIds?: string[] }  — omit to triage all backlog tasks
   * Returns: array of triage results
   */
  router.post('/triage', async (req, res) => {
    try {
      const client = getClient();
      const { taskIds } = req.body as { taskIds?: string[] };

      const allTasks = await storage.getTasks(taskIds ? undefined : { status: 'backlog' });
      const tasks = taskIds
        ? allTasks.filter((t) => taskIds.includes(t.id))
        : allTasks;

      if (tasks.length === 0) return res.json({ results: [] });

      const sprints = await storage.getSprints();
      const activeSprint = sprints.find((s) => s.status === 'active');
      const planningSprint = sprints.find((s) => s.status === 'planning');
      const targetSprint = activeSprint ?? planningSprint;

      const taskList = tasks.map((t) =>
        `- ${t.id}: [${t.type}] ${t.title} | priority=${t.priority} | assignee=${t.assignee ?? '-'} | estimate=${t.estimate ?? '?'}pts`
      ).join('\n');

      const prompt = `你是 Sprint 計畫助理。以下是待辦清單中的任務，請分析並給出排程建議。

## 當前 Sprint
${targetSprint ? `${targetSprint.name} (${targetSprint.status}), 計畫速度: ${targetSprint.velocity_planned ?? '未設定'} pts` : '目前沒有進行中的 Sprint'}

## 待處理任務
${taskList}

請以 JSON 陣列回覆，每個元素對應一個任務：
[
  {
    "id": "TASK-001",
    "suggestedPriority": "high",
    "suggestedSprint": "${targetSprint?.id ?? 'sprint-id 或 null'}",
    "estimateHint": 3,
    "notes": "簡短說明"
  }
]

排序依重要性（critical > high > medium > low）。回覆僅包含 JSON 陣列。`;

      const message = await client.messages.create({
        model: MODEL,
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = message.content[0].type === 'text' ? message.content[0].text : '';
      try {
        const results = JSON.parse(text);
        res.json({ results });
      } catch {
        res.json({ results: [], raw: text });
      }
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  /**
   * POST /api/ai/sprint-plan
   * Body: { sprintId: string, goal?: string }
   * Returns: suggested tasks to include in the sprint
   */
  router.post('/sprint-plan', async (req, res) => {
    try {
      const client = getClient();
      const { sprintId, goal } = req.body as { sprintId: string; goal?: string };
      if (!sprintId) return res.status(400).json({ error: 'sprintId is required' });

      const sprint = await storage.getSprint(sprintId);
      if (!sprint) return res.status(404).json({ error: 'Sprint not found' });

      const [backlog, sprintTasks] = await Promise.all([
        storage.getTasks({ status: 'backlog' }),
        storage.getTasks({ sprint: sprintId }),
      ]);

      const capacity = sprint.velocity_planned ?? 0;
      const currentPoints = sprintTasks.reduce((s, t) => s + (t.estimate ?? 0), 0);
      const remaining = capacity > 0 ? capacity - currentPoints : null;

      const backlogList = backlog.slice(0, 30).map((t) =>
        `- ${t.id}: [${t.type}|${t.priority}] ${t.title} | estimate=${t.estimate ?? '?'}pts | assignee=${t.assignee ?? '-'}`
      ).join('\n');

      const prompt = `你是 Sprint 計畫助理。請幫忙決定哪些 backlog 任務應進入此 Sprint。

## Sprint 資訊
- ID: ${sprint.id}
- 名稱: ${sprint.name}
- 目標: ${goal ?? sprint.goal ?? '未設定'}
- 計畫速度: ${capacity > 0 ? `${capacity} pts` : '未設定'}
- 已排入: ${currentPoints} pts
${remaining !== null ? `- 剩餘容量: ${remaining} pts` : ''}

## 已在 Sprint 中的任務 (${sprintTasks.length} 個)
${sprintTasks.map((t) => `- ${t.id}: ${t.title} (${t.estimate ?? '?'}pts)`).join('\n') || '(空)'}

## Backlog 候選 (前 30 個)
${backlogList || '(空)'}

請以 JSON 回覆，建議應加入此 Sprint 的任務 ID 列表：
{
  "recommended": ["TASK-001", "TASK-003"],
  "totalEstimate": 數字,
  "reasoning": "選擇原因簡述"
}

優先選擇：符合 sprint goal、高優先級、估算合理的任務。回覆僅包含 JSON。`;

      const message = await client.messages.create({
        model: MODEL,
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = message.content[0].type === 'text' ? message.content[0].text : '';
      try {
        res.json(JSON.parse(text));
      } catch {
        res.json({ recommended: [], raw: text });
      }
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  return router;
}
