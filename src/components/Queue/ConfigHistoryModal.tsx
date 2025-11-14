import { Clock, X, RotateCcw, Eye, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface ConfigChange {
  id: string;
  queue_id: string;
  changed_by: string;
  change_reason: string;
  changes: Record<string, { old: any; new: any }>;
  config_snapshot: any;
  created_at: string;
}

interface ConfigHistoryModalProps {
  queueId: string;
  queueName: string;
  onClose: () => void;
  onRestore: (config: any) => void;
}

export default function ConfigHistoryModal({ queueId, queueName, onClose, onRestore }: ConfigHistoryModalProps) {
  const [history, setHistory] = useState<ConfigChange[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChange, setSelectedChange] = useState<ConfigChange | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [compareChange, setCompareChange] = useState<ConfigChange | null>(null);

  useEffect(() => {
    loadHistory();
  }, [queueId]);

  async function loadHistory() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('queue_config_history')
        .select('*')
        .eq('queue_id', queueId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setHistory(data || []);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function formatChangeKey(key: string) {
    return key
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  function handleRestore(change: ConfigChange) {
    if (confirm(`Are you sure you want to restore this configuration?\n\nThis will revert the queue to settings from ${formatDate(change.created_at)}.`)) {
      onRestore(change.config_snapshot);
      onClose();
    }
  }

  function exportHistory() {
    const csv = [
      ['Date', 'Changed By', 'Reason', 'Changes'].join(','),
      ...history.map((h) =>
        [
          formatDate(h.created_at),
          h.changed_by,
          h.change_reason || 'N/A',
          Object.keys(h.changes).length + ' changes',
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${queueName}_history.csv`;
    a.click();
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-[#3a3a4c]">
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-[#4f46e5]" />
            <div>
              <h2 className="text-xl font-semibold text-[#EAEAEA]">Configuration History</h2>
              <p className="text-sm text-[#A0A0B0]">{queueName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0] hover:text-[#EAEAEA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center py-12 text-[#A0A0B0]">Loading history...</div>
          ) : history.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-[#A0A0B0] mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[#EAEAEA] mb-2">No History Yet</h3>
              <p className="text-[#A0A0B0]">Configuration changes will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((change) => (
                <div
                  key={change.id}
                  className="bg-[#1e1e2f] rounded-lg border border-[#3a3a4c] p-4 hover:border-[#4f46e5] transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-[#EAEAEA]">{formatDate(change.created_at)}</span>
                        <span className="text-sm text-[#A0A0B0]">•</span>
                        <span className="text-sm text-[#4f46e5]">{change.changed_by}</span>
                      </div>
                      {change.change_reason && (
                        <p className="text-sm text-[#A0A0B0] italic">{change.change_reason}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setCompareChange(change);
                          setShowDiff(true);
                        }}
                        className="px-3 py-1.5 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded text-sm font-medium transition-colors flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      <button
                        onClick={() => handleRestore(change)}
                        className="px-3 py-1.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded text-sm font-medium transition-colors flex items-center gap-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Restore
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A0A0B0] mb-2">Changes:</p>
                    {Object.entries(change.changes).slice(0, 3).map(([key, value]: [string, any]) => (
                      <div key={key} className="text-sm text-[#EAEAEA] flex items-start gap-2">
                        <span className="text-[#A0A0B0]">•</span>
                        <span>
                          <span className="font-medium">{formatChangeKey(key)}:</span>{' '}
                          <span className="text-[#ef4444]">{String(value.old)}</span>
                          {' → '}
                          <span className="text-[#22c55e]">{String(value.new)}</span>
                        </span>
                      </div>
                    ))}
                    {Object.keys(change.changes).length > 3 && (
                      <p className="text-xs text-[#A0A0B0] ml-4">
                        +{Object.keys(change.changes).length - 3} more changes
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#3a3a4c] flex justify-between items-center">
          <p className="text-sm text-[#A0A0B0]">{history.length} configuration changes</p>
          <div className="flex gap-3">
            <button
              onClick={exportHistory}
              disabled={history.length === 0}
              className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {showDiff && compareChange && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-3xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-[#3a3a4c]">
              <h3 className="text-lg font-semibold text-[#EAEAEA]">Configuration Details</h3>
              <button
                onClick={() => setShowDiff(false)}
                className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0] hover:text-[#EAEAEA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-4">
                <p className="text-sm text-[#A0A0B0] mb-1">Changed by</p>
                <p className="text-[#EAEAEA] font-medium">{compareChange.changed_by}</p>
              </div>
              <div className="mb-4">
                <p className="text-sm text-[#A0A0B0] mb-1">Date</p>
                <p className="text-[#EAEAEA]">{formatDate(compareChange.created_at)}</p>
              </div>
              {compareChange.change_reason && (
                <div className="mb-6">
                  <p className="text-sm text-[#A0A0B0] mb-1">Reason</p>
                  <p className="text-[#EAEAEA] italic">{compareChange.change_reason}</p>
                </div>
              )}

              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#A0A0B0] mb-3">All Changes:</p>
                {Object.entries(compareChange.changes).map(([key, value]: [string, any]) => (
                  <div key={key} className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                    <p className="font-medium text-[#EAEAEA] mb-2">{formatChangeKey(key)}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-[#A0A0B0] mb-1">Before</p>
                        <p className="text-sm text-[#ef4444] font-mono">{String(value.old)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#A0A0B0] mb-1">After</p>
                        <p className="text-sm text-[#22c55e] font-mono">{String(value.new)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-[#3a3a4c] flex justify-end gap-3">
              <button
                onClick={() => setShowDiff(false)}
                className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleRestore(compareChange);
                  setShowDiff(false);
                }}
                className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Restore This Version
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
