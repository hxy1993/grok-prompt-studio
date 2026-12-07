'use strict';

const vscode = require('vscode');
const {
  DEFAULT_MODEL,
  getTemplateList,
  renderTemplate,
  buildChatCompletionsPayload,
  describeRequest,
} = require('./lib/prompt');

function getSelection(editor) {
  if (!editor || editor.selection.isEmpty) {
    return '';
  }
  return editor.document.getText(editor.selection);
}

/**
 * Insert a rendered template at the cursor. If text is selected, the
 * template wraps that selection (the selected code is embedded in the
 * prompt); otherwise a placeholder version is inserted at the cursor.
 */
async function insertTemplate(taskId) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    await vscode.window.showInformationMessage(
      'Grok Prompt Studio: open a file first, then run the command again.'
    );
    return;
  }
  const selection = getSelection(editor);
  const languageId = editor.document.languageId || '';
  const text = renderTemplate(taskId, selection, languageId);

  await editor.edit((editBuilder) => {
    if (!editor.selection.isEmpty) {
      editBuilder.replace(editor.selection, text);
    } else {
      editBuilder.insert(editor.selection.active, text);
    }
  });
}

async function pickTask() {
  const items = getTemplateList().map((t) => ({
    label: t.title,
    description: t.description,
    id: t.id,
  }));
  const picked = await vscode.window.showQuickPick(items, {
    placeHolder: 'Choose a Grok task for the selected code',
  });
  return picked ? picked.id : undefined;
}

async function insertTemplateWithPicker() {
  const taskId = await pickTask();
  if (taskId) {
    await insertTemplate(taskId);
  }
}

/**
 * Build a Grok API chat-completions payload from the selected code and a
 * chosen task, then copy it (as JSON) to the clipboard. BYOK style: the
 * API key is read from the `grokPromptStudio.apiKey` setting and is never
 * hard-coded or embedded in the payload — it belongs in the
 * Authorization header when the request is actually sent.
 */
async function buildApiPayload() {
  const editor = vscode.window.activeTextEditor;
  const code = editor ? getSelection(editor) : '';
  if (!code) {
    await vscode.window.showInformationMessage(
      'Grok Prompt Studio: select some code first, then run "Build Grok API Payload".'
    );
    return;
  }

  const taskId = await pickTask();
  if (!taskId) {
    return;
  }

  const config = vscode.workspace.getConfiguration('grokPromptStudio');
  const model = config.get('model', DEFAULT_MODEL) || DEFAULT_MODEL;
  const apiKey = config.get('apiKey', '');

  const payload = buildChatCompletionsPayload({
    model,
    taskId,
    code,
    languageId: editor.document.languageId || '',
  });
  const request = describeRequest(payload, apiKey);

  await vscode.env.clipboard.writeText(JSON.stringify(request, null, 2));

  if (!apiKey) {
    await vscode.window.showWarningMessage(
      'Grok Prompt Studio: payload copied to clipboard. Tip: set ' +
        '"grokPromptStudio.apiKey" in Settings to note that your key is ' +
        'configured — the key itself is never put in the payload.'
    );
  } else {
    await vscode.window.showInformationMessage(
      'Grok Prompt Studio: Grok API request payload copied to clipboard (model: ' +
        model +
        ').'
    );
  }
}

function activate(context) {
  const disposables = [
    vscode.commands.registerCommand('grokPromptStudio.insertCodeReview', () =>
      insertTemplate('codeReview')
    ),
    vscode.commands.registerCommand('grokPromptStudio.insertExplainCode', () =>
      insertTemplate('explainCode')
    ),
    vscode.commands.registerCommand('grokPromptStudio.insertGenerateTests', () =>
      insertTemplate('generateTests')
    ),
    vscode.commands.registerCommand('grokPromptStudio.insertDebug', () =>
      insertTemplate('debug')
    ),
    vscode.commands.registerCommand(
      'grokPromptStudio.insertTemplate',
      insertTemplateWithPicker
    ),
    vscode.commands.registerCommand(
      'grokPromptStudio.buildApiPayload',
      buildApiPayload
    ),
  ];
  context.subscriptions.push(...disposables);
}

function deactivate() {}

module.exports = { activate, deactivate };
