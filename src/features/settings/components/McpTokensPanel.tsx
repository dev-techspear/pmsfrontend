import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Copy, KeyRound, Plus, Shield, Trash2, X } from 'lucide-react';
import { Button } from '@/components/forms/Button';
import { TextInput } from '@/components/forms/TextInput';
import { FormField } from '@/components/forms/FormField';
import { api } from '@/api/client';
import { formatMcpToolLabel, MCP } from '@/constants/constants';
import { useAuth } from '@/auth/AuthProvider';
import { isAdmin, settingsTabs } from '@/utils/permissions';
import { useToast } from '@/providers/ToastContext';
import {
  getAllowedMcpLifetimeOptions,
  MCP_TOKEN_DEFAULT_LIFETIME_DAYS,
  MCP_TOKEN_FORM_FIELDS,
  McpTokenCreated,
  mcpTokensService,
} from '@/api/services/mcpTokens.service';

const fmt = (d?: string | null) => {
  try {
    return d ? format(new Date(d), 'MMM d, yyyy') : '—';
  } catch {
    return d ?? '—';
  }
};

const errMsg = (e: unknown, fallback: string) => {
  const anyErr = e as { response?: { data?: { message?: string } }; message?: string };
  return anyErr?.response?.data?.message || anyErr?.message || fallback;
};

/** The MCP server sits at the API root (not under /api/v1), on the same host as the API. */
export const mcpEndpointUrl = () =>
  new URL(MCP.ENDPOINT_PATH, new URL(String(api.defaults.baseURL ?? ''), window.location.origin).origin).toString();

function SecretRevealModal({
  created,
  onClose,
}: {
  created: McpTokenCreated;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(created.token);
      showToast('success', 'Copied', 'Token copied to clipboard.');
    } catch {
      showToast('error', 'Copy failed', 'Could not copy the token.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="MCP token created"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">MCP token created</h2>
            <p className="mt-2 text-sm font-medium text-amber-700 dark:text-amber-300">
              Copy this token now. It will not be shown again.
            </p>
          </div>
          <Button type="button" variant="secondary" className="!h-9 !w-9 !rounded-xl !p-0" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="space-y-2">
          <label className="text-[12px] font-black uppercase tracking-widest text-slate-500">Token</label>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
            <code className="flex-1 break-all text-[13px] text-slate-800 dark:text-slate-100">{created.token}</code>
            <Button type="button" variant="secondary" className="!h-9 !rounded-xl shrink-0" onClick={copy}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="mt-4 space-y-1 text-[13px] text-slate-500">
          <p>
            Server URL: <code data-testid="mcp-endpoint" className="break-all rounded bg-slate-100 px-1 dark:bg-slate-800">{mcpEndpointUrl()}</code>
          </p>
          <p>
            Send the token as <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">Authorization: Bearer …</code>
          </p>
        </div>
        <div className="mt-8 flex justify-end">
          <Button type="button" variant="primary" className="!rounded-2xl px-6" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

export function McpTokensPanel() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [expiresInDays, setExpiresInDays] = useState<number>(MCP_TOKEN_DEFAULT_LIFETIME_DAYS);
  const [scopeKey, setScopeKey] = useState<string>(MCP.DEFAULT_SCOPE_KEY);
  const [nameError, setNameError] = useState('');
  const [created, setCreated] = useState<McpTokenCreated | null>(null);

  const canAccessMcp = !user || settingsTabs.mcp(user.role);
  const adminUser = isAdmin(user?.role?.name);
  const lifetimeOptions = getAllowedMcpLifetimeOptions(scopeKey, adminUser);
  const showNonAdminWriteCap = scopeKey === MCP.SCOPES.WRITE && !adminUser;

  const fieldByName = Object.fromEntries(
    MCP_TOKEN_FORM_FIELDS.map((field) => [field.name, field])
  ) as Record<(typeof MCP_TOKEN_FORM_FIELDS)[number]['name'], (typeof MCP_TOKEN_FORM_FIELDS)[number]>;

  const { data: tokens = [], isLoading } = useQuery({
    queryKey: ['mcp', 'tokens'],
    queryFn: mcpTokensService.list,
    enabled: canAccessMcp,
  });

  const {
    data: allowedTools = [],
    isLoading: isToolsLoading,
    isError: isToolsError,
    refetch: refetchTools,
  } = useQuery({
    queryKey: ['mcp', 'tools'],
    queryFn: mcpTokensService.tools,
    enabled: canAccessMcp,
  });

  const createMutation = useMutation({
    mutationFn: mcpTokensService.create,
    onSuccess: (row) => {
      setCreated(row);
      setName('');
      setExpiresInDays(MCP_TOKEN_DEFAULT_LIFETIME_DAYS);
      setScopeKey(MCP.DEFAULT_SCOPE_KEY);
      queryClient.invalidateQueries({ queryKey: ['mcp', 'tokens'] });
      showToast('success', 'Created', 'MCP token created. Copy it before closing the dialog.');
    },
    onError: (e) => showToast('error', 'Error', errMsg(e, 'Could not create the token.')),
  });

  const revokeMutation = useMutation({
    mutationFn: mcpTokensService.revoke,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mcp', 'tokens'] });
      showToast('success', 'Revoked', 'Token revoked.');
    },
    onError: (e) => showToast('error', 'Error', errMsg(e, 'Could not revoke the token.')),
  });

  const sorted = useMemo(
    () => [...tokens].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [tokens],
  );

  const handleScopeChange = (nextScopeKey: string) => {
    setScopeKey(nextScopeKey);
    const allowed = getAllowedMcpLifetimeOptions(nextScopeKey, adminUser);
    if (!allowed.some((opt) => opt.days === expiresInDays)) {
      setExpiresInDays(allowed[0]?.days ?? MCP.NON_ADMIN_WRITE_MAX_LIFETIME_DAYS);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError(MCP.NAME_REQUIRED_MESSAGE);
      return;
    }
    setNameError('');
    const scopes = [...(MCP.SCOPE_OPTIONS.find((o) => o.key === scopeKey)?.scopes ?? [MCP.SCOPES.READ])];
    const effectiveExpiresInDays = lifetimeOptions.some((opt) => opt.days === expiresInDays)
      ? expiresInDays
      : (lifetimeOptions[0]?.days ?? MCP.NON_ADMIN_WRITE_MAX_LIFETIME_DAYS);
    createMutation.mutate({ name: name.trim(), expires_in_days: effectiveExpiresInDays, scopes });
  };

  if (!canAccessMcp) {
    return null;
  }

  return (
    <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-10">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">MCP access</h1>
        <p className="mt-2 text-[15px] text-slate-500">
          Create personal access tokens for IDE MCP clients. The full token is shown once at creation. Read only is the safe default; choose read and write only for a client you trust to change data.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="mb-10 space-y-6 rounded-3xl border border-slate-100 bg-slate-50/50 p-8 dark:border-slate-800 dark:bg-slate-800/20"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <FormField
            label={fieldByName.name.label}
            htmlFor={fieldByName.name.htmlFor}
            required={fieldByName.name.required}
            error={nameError || null}
          >
            <TextInput
              id={fieldByName.name.htmlFor}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cursor on laptop"
              aria-required={fieldByName.name.required}
              className="h-12 rounded-xl border-slate-200 dark:border-slate-700"
            />
          </FormField>
          <FormField
            label={fieldByName.scope.label}
            htmlFor={fieldByName.scope.htmlFor}
            required={fieldByName.scope.required}
          >
            <select
              id={fieldByName.scope.htmlFor}
              value={scopeKey}
              onChange={(e) => handleScopeChange(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[14px] text-slate-700 outline-none focus:border-brand-teal-500 focus:ring-2 focus:ring-brand-teal-500/50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
            >
              {MCP.SCOPE_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            label={fieldByName.expiresInDays.label}
            htmlFor={fieldByName.expiresInDays.htmlFor}
            required={fieldByName.expiresInDays.required}
            hint={showNonAdminWriteCap ? MCP.NON_ADMIN_WRITE_LIFETIME_HINT : undefined}
          >
            <select
              id={fieldByName.expiresInDays.htmlFor}
              value={
                lifetimeOptions.some((opt) => opt.days === expiresInDays)
                  ? expiresInDays
                  : (lifetimeOptions[0]?.days ?? MCP.NON_ADMIN_WRITE_MAX_LIFETIME_DAYS)
              }
              onChange={(e) => setExpiresInDays(Number(e.target.value))}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-[14px] text-slate-700 outline-none focus:border-brand-teal-500 focus:ring-2 focus:ring-brand-teal-500/50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
            >
              {lifetimeOptions.map((opt) => (
                <option key={opt.days} value={opt.days}>
                  {opt.label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <Button
          type="submit"
          variant="primary"
          disabled={createMutation.isPending}
          className="!rounded-2xl border-0 bg-brand-teal-600 px-6 font-bold text-white shadow-lg shadow-brand-teal-500/20 hover:bg-brand-teal-700"
        >
          <Plus className="h-4 w-4" />
          {createMutation.isPending ? 'Creating…' : 'Create token'}
        </Button>
      </form>

      <div className="mb-10 overflow-hidden rounded-3xl border border-slate-200 shadow-sm dark:border-slate-800">
        <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <Shield className="h-4 w-4 text-brand-teal-600" />
          <h2 className="text-[14px] font-black uppercase tracking-widest text-slate-500">
            What your token can do
          </h2>
        </div>
        {isToolsLoading ? (
          <p className="px-6 py-6 text-sm text-slate-500">Loading allowed actions…</p>
        ) : isToolsError ? (
          <div className="flex items-center justify-between gap-4 px-6 py-6">
            <p className="text-sm text-red-600">Could not load allowed actions.</p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => refetchTools()}
              className="!rounded-xl px-4 py-2 text-xs font-bold"
            >
              Retry
            </Button>
          </div>
        ) : allowedTools.length === 0 ? (
          <p className="px-6 py-6 text-sm text-slate-500">No MCP actions are available for your role.</p>
        ) : (
          <ul className="flex flex-wrap gap-2 px-6 py-5">
            {allowedTools.map((tool) => (
              <li
                key={tool}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
              >
                {formatMcpToolLabel(tool)}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm dark:border-slate-800">
        <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <KeyRound className="h-4 w-4 text-brand-teal-600" />
          <h2 className="text-[14px] font-black uppercase tracking-widest text-slate-500">Your tokens</h2>
        </div>
        {isLoading ? (
          <p className="px-6 py-8 text-sm text-slate-500">Loading…</p>
        ) : sorted.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-500">No tokens yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {sorted.map((t) => {
              const revoked = !!t.revoked_at;
              const expired = !revoked && new Date(t.expires_at).getTime() < Date.now();
              return (
                <li key={t.id} className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{t.name}</span>
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[12px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {t.prefix}…
                      </code>
                      {revoked ? (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold uppercase text-red-700 dark:bg-red-900/40 dark:text-red-300">
                          Revoked
                        </span>
                      ) : expired ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                          Expired
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold uppercase text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[12px] font-medium text-slate-500">
                      Created {fmt(t.created_at)} · Expires {fmt(t.expires_at)}
                      {t.last_used_at ? ` · Last used ${fmt(t.last_used_at)}` : ''}
                      {t.scopes?.length ? ` · ${t.scopes.join(', ')}` : ''}
                    </p>
                  </div>
                  {!revoked ? (
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={revokeMutation.isPending}
                      className="!rounded-xl shrink-0"
                      onClick={() => {
                        if (window.confirm(`Revoke “${t.name}”? This cannot be undone.`)) {
                          revokeMutation.mutate(t.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                      Revoke
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {created ? <SecretRevealModal created={created} onClose={() => setCreated(null)} /> : null}
    </div>
  );
}
