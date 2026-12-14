import React, { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  PlugZap,
  Plus,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/forms/Button';
import { FormField } from '@/components/forms/FormField';
import { TextInput } from '@/components/forms/TextInput';
import { PageLayout } from '@/layouts/PageWrapper/PageLayout';
import { MCP } from '@/constants/constants';
import { useToast } from '@/providers/ToastContext';
import {
  MCP_TOKEN_DEFAULT_LIFETIME_DAYS,
  MCP_TOKEN_LIFETIME_OPTIONS,
  mcpTokensService,
} from '@/api/services/mcpTokens.service';
import {
  McpClientId,
  McpConnectionTestResult,
  buildMcpClientSnippet,
  resolveMcpEndpointUrl,
  testMcpConnection,
} from './mcpSetupConfig';

const errMsg = (e: unknown, fallback: string) => {
  const anyErr = e as { response?: { data?: { message?: string } }; message?: string };
  return anyErr?.response?.data?.message || anyErr?.message || fallback;
};

export function McpSetupGuidePanel() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const endpointUrl = useMemo(() => resolveMcpEndpointUrl(), []);

  const [activeClient, setActiveClient] = useState<McpClientId>('cursor');
  const [tokenInput, setTokenInput] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [createdBanner, setCreatedBanner] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [tokenName, setTokenName] = useState('');
  const [scopeKey, setScopeKey] = useState<string>(MCP.DEFAULT_SCOPE_KEY);
  const [expiresInDays, setExpiresInDays] = useState<number>(MCP_TOKEN_DEFAULT_LIFETIME_DAYS);
  const [tokenNameError, setTokenNameError] = useState('');

  const [testing, setTesting] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<McpConnectionTestResult | null>(null);

  const snippet = useMemo(
    () => buildMcpClientSnippet(activeClient, endpointUrl, tokenInput),
    [activeClient, endpointUrl, tokenInput],
  );

  const createMutation = useMutation({
    mutationFn: mcpTokensService.create,
    onSuccess: (created) => {
      setTokenInput(created.token);
      setCreatedBanner(true);
      setShowCreateForm(false);
      setTokenName('');
      setScopeKey(MCP.DEFAULT_SCOPE_KEY);
      setExpiresInDays(MCP_TOKEN_DEFAULT_LIFETIME_DAYS);
      setTestError(null);
      setTestResult(null);
      queryClient.invalidateQueries({ queryKey: ['mcp', 'tokens'] });
      showToast('success', 'Token created', 'Token created and inserted into your IDE snippets below.');
    },
    onError: (err) => {
      showToast('error', 'Token error', errMsg(err, 'Could not create the MCP token.'));
    },
  });

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast('success', 'Copied', `${label} copied to clipboard.`);
    } catch {
      showToast('error', 'Copy failed', `Could not copy ${label.toLowerCase()}.`);
    }
  };

  const handleCreateToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenName.trim()) {
      setTokenNameError(MCP.NAME_REQUIRED_MESSAGE);
      return;
    }
    setTokenNameError('');
    const scopes = [...(MCP.SCOPE_OPTIONS.find((o) => o.key === scopeKey)?.scopes ?? [MCP.SCOPES.READ])];
    createMutation.mutate({ name: tokenName.trim(), expires_in_days: expiresInDays, scopes });
  };

  const handleTestConnection = async () => {
    setTestError(null);
    setTestResult(null);
    if (!tokenInput.trim()) {
      setTestError(MCP.TOKEN_REQUIRED_MESSAGE);
      return;
    }

    setTesting(true);
    try {
      const result = await testMcpConnection(endpointUrl, tokenInput);
      setTestResult(result);
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'Connection test failed.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            MCP setup guide
          </h1>
          <p className="mt-2 text-[15px] text-slate-500">
            Connect Cursor, VS Code, Claude Code, or Claude Desktop directly to Spear PMS using a personal access token and test the live connection in one place.
          </p>
        </div>
      </div>

      {/* Endpoint bar */}
      <section className="rounded-3xl border border-slate-200/80 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-800/30">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">
              PMS MCP Endpoint
            </span>
            <div className="mt-1">
              <code
                data-testid="mcp-guide-endpoint"
                className="break-all rounded-lg bg-white px-2.5 py-1 text-[13px] font-semibold text-slate-800 shadow-xs dark:bg-slate-900 dark:text-slate-100"
              >
                {endpointUrl}
              </code>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            className="!rounded-xl shrink-0"
            onClick={() => copyText(endpointUrl, 'Endpoint URL')}
          >
            <Copy className="h-4 w-4" />
            Copy URL
          </Button>
        </div>
      </section>

      {/* Step 1: Token (create inline or paste existing) */}
      <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-brand-teal-600" />
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                1. Personal Access Token
              </h2>
              <p className="text-xs text-slate-500">
                Create a token right here or paste an existing token to pre-fill every IDE snippet and run the test.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            className="!rounded-xl shrink-0"
            onClick={() => setShowCreateForm((prev) => !prev)}
          >
            <Plus className="h-4 w-4" />
            {showCreateForm ? 'Cancel' : 'Create new token'}
          </Button>
        </div>

        {showCreateForm && (
          <form
            onSubmit={handleCreateToken}
            className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 dark:border-slate-700 dark:bg-slate-800/40"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Token name" htmlFor="mcp-guide-token-name" required error={tokenNameError || null}>
                <TextInput
                  id="mcp-guide-token-name"
                  value={tokenName}
                  onChange={(e) => {
                    setTokenName(e.target.value);
                    if (tokenNameError) setTokenNameError('');
                  }}
                  placeholder="Cursor workstation"
                  aria-required="true"
                  className="h-11 rounded-xl border-slate-200 dark:border-slate-700"
                />
              </FormField>
              <FormField label="Access" htmlFor="mcp-guide-token-scope">
                <select
                  id="mcp-guide-token-scope"
                  value={scopeKey}
                  onChange={(e) => setScopeKey(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-teal-500 focus:ring-2 focus:ring-brand-teal-500/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {MCP.SCOPE_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Expires in" htmlFor="mcp-guide-token-expiry">
                <select
                  id="mcp-guide-token-expiry"
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-teal-500 focus:ring-2 focus:ring-brand-teal-500/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {MCP_TOKEN_LIFETIME_OPTIONS.map((opt) => (
                    <option key={opt.days} value={opt.days}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Fields marked with <span className="font-bold text-red-600">*</span> are required.
              </p>
              <Button
                type="submit"
                variant="primary"
                disabled={createMutation.isPending}
                className="!rounded-xl border-0 bg-brand-teal-600 px-5 font-bold text-white hover:bg-brand-teal-700"
              >
                {createMutation.isPending ? 'Creating…' : 'Generate token'}
              </Button>
            </div>
          </form>
        )}

        {createdBanner && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200"
          >
            Token created and inserted into your IDE snippets below. Save your configuration now — the plaintext secret is not stored and will disappear when you leave this page.
          </div>
        )}

        <FormField
          label="Active MCP token for snippets & test"
          htmlFor="mcp-guide-active-token"
          required
          error={testError === MCP.TOKEN_REQUIRED_MESSAGE ? testError : null}
        >
          <div className="relative">
            <TextInput
              id="mcp-guide-active-token"
              type={showToken ? 'text' : 'password'}
              value={tokenInput}
              onChange={(e) => {
                setTokenInput(e.target.value);
                if (createdBanner && !e.target.value) setCreatedBanner(false);
                if (testError) setTestError(null);
              }}
              placeholder="pms_pat_... (leave empty to show placeholder)"
              aria-required="true"
              className="h-11 w-full rounded-xl border-slate-200 pr-11 font-mono text-sm dark:border-slate-700"
            />
            <button
              type="button"
              onClick={() => setShowToken((prev) => !prev)}
              aria-label={showToken ? 'Hide token' : 'Show token'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </FormField>
      </section>

      {/* Step 2: Copyable IDE Snippets */}
      <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-5 w-5 text-brand-teal-600" />
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              2. Copy IDE Configuration
            </h2>
            <p className="text-xs text-slate-500">
              Select your editor or desktop client and copy the pre-filled configuration.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="MCP IDE clients"
          className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
        >
          {MCP.CLIENTS.map((client) => {
            const selected = activeClient === client.id;
            return (
              <button
                key={client.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveClient(client.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  selected
                    ? 'bg-brand-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {client.label}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" aria-label={snippet.label} className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-500">
              Config file: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{snippet.configPath}</code>
              <span className="mt-1 block">{snippet.instructions}</span>
            </div>
            <Button
              type="button"
              variant="secondary"
              className="!rounded-xl shrink-0"
              onClick={() => copyText(snippet.primarySnippet, `${snippet.label} config`)}
            >
              <Copy className="h-4 w-4" />
              Copy config
            </Button>
          </div>

          <pre
            data-testid="mcp-primary-snippet"
            className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-800"
          >
            <code>{snippet.primarySnippet}</code>
          </pre>

          {snippet.secondarySnippet && (
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {snippet.secondaryLabel}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  className="!rounded-xl !h-8 !px-3 !text-xs"
                  onClick={() => copyText(snippet.secondarySnippet!, snippet.secondaryLabel || 'Config')}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy JSON
                </Button>
              </div>
              <pre
                data-testid="mcp-secondary-snippet"
                className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-800"
              >
                <code>{snippet.secondarySnippet}</code>
              </pre>
            </div>
          )}
        </div>
      </section>

      {/* Step 3: Live Connection Test */}
      <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <PlugZap className="h-5 w-5 text-brand-teal-600" />
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                3. Connection Test
              </h2>
              <p className="text-xs text-slate-500">
                Verify your Bearer token against the live <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">/mcp</code> endpoint (<code className="rounded bg-slate-100 px-1 dark:bg-slate-800">ping</code> & <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">tools/list</code>).
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="primary"
            disabled={testing}
            onClick={handleTestConnection}
            className="!rounded-xl border-0 bg-brand-teal-600 px-5 font-bold text-white hover:bg-brand-teal-700"
          >
            <PlugZap className="h-4 w-4" />
            {testing ? 'Testing…' : 'Test connection'}
          </Button>
        </div>

        {testResult && (
          <div
            role="status"
            data-testid="mcp-test-success"
            className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-bold">Connected to PMS MCP</p>
              <p className="mt-0.5 text-xs">
                ping: <strong>{testResult.pingResult}</strong>
                {testResult.toolCount !== null ? ` · ${testResult.toolCount} tools available` : ''}
                {` · ${testResult.latencyMs} ms`}
              </p>
            </div>
          </div>
        )}

        {testError && testError !== MCP.TOKEN_REQUIRED_MESSAGE && (
          <div
            role="alert"
            data-testid="mcp-test-error"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <p className="font-bold">Connection test failed</p>
              <p className="mt-0.5 text-xs">{testError}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export function McpSetupGuidePage() {
  return (
    <PageLayout title="MCP setup guide">
      <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
        <McpSetupGuidePanel />
      </div>
    </PageLayout>
  );
}
