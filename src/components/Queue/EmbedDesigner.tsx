import { Palette, Image as ImageIcon, Type, Plus, X, Save, ExternalLink, BarChart3 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface EmbedField {
  name: string;
  value: string;
  inline: boolean;
}

interface EmbedConfig {
  title: string;
  description: string;
  color: string;
  dynamic_color: boolean;
  thumbnail_url: string;
  image_url: string;
  footer_text: string;
  footer_icon_url: string;
  show_timestamp: boolean;
  show_status_button: boolean;
  show_leaderboard_button: boolean;
  fields: EmbedField[];
}

interface EmbedDesignerProps {
  queueId: string;
  queueName: string;
  currentPlayers: number;
  maxPlayers: number;
  avgMMR: number;
  winDelta: number;
  lossDelta: number;
  isTournament?: boolean;
  onSave: (config: EmbedConfig) => void;
}

export default function EmbedDesigner({
  queueId,
  queueName,
  currentPlayers,
  maxPlayers,
  avgMMR,
  winDelta,
  lossDelta,
  isTournament = false,
  onSave,
}: EmbedDesignerProps) {
  const [config, setConfig] = useState<EmbedConfig>({
    title: '{QUEUE_NAME}',
    description: 'Join the competitive ranked queue!',
    color: '#4f46e5',
    dynamic_color: false,
    thumbnail_url: '',
    image_url: '',
    footer_text: 'CoreBot Matchmaking',
    footer_icon_url: '',
    show_timestamp: true,
    show_status_button: false,
    show_leaderboard_button: false,
    fields: [],
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEmbedConfig();
  }, [queueId]);

  async function loadEmbedConfig() {
    try {
      const { data, error } = await supabase
        .from('queue_embeds')
        .select('*')
        .eq('queue_id', queueId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setConfig({
          title: data.title || '{QUEUE_NAME}',
          description: data.description || '',
          color: data.color || '#4f46e5',
          dynamic_color: data.dynamic_color || false,
          thumbnail_url: data.thumbnail_url || '',
          image_url: data.image_url || '',
          footer_text: data.footer_text || '',
          footer_icon_url: data.footer_icon_url || '',
          show_timestamp: data.show_timestamp !== false,
          show_status_button: data.show_status_button || false,
          show_leaderboard_button: data.show_leaderboard_button || false,
          fields: data.fields || [],
        });
      }
    } catch (err) {
      console.error('Failed to load embed config:', err);
    }
  }

  async function handleSave() {
    try {
      setSaving(true);

      const { error } = await supabase
        .from('queue_embeds')
        .upsert({
          queue_id: queueId,
          ...config,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      onSave(config);
    } catch (err) {
      console.error('Failed to save embed config:', err);
    } finally {
      setSaving(false);
    }
  }

  function addField() {
    setConfig({
      ...config,
      fields: [...config.fields, { name: 'Field Name', value: 'Field Value', inline: true }],
    });
  }

  function removeField(index: number) {
    setConfig({
      ...config,
      fields: config.fields.filter((_, i) => i !== index),
    });
  }

  function updateField(index: number, field: Partial<EmbedField>) {
    const newFields = [...config.fields];
    newFields[index] = { ...newFields[index], ...field };
    setConfig({ ...config, fields: newFields });
  }

  function replaceVariables(text: string): string {
    return text
      .replace(/{QUEUE_NAME}/g, queueName)
      .replace(/{PLAYERS}/g, String(currentPlayers))
      .replace(/{MAX_PLAYERS}/g, String(maxPlayers))
      .replace(/{AVG_MMR}/g, String(avgMMR))
      .replace(/{WIN_DELTA}/g, String(winDelta))
      .replace(/{LOSS_DELTA}/g, String(lossDelta));
  }

  const presets = [
    { name: 'Blue', color: '#4f46e5' },
    { name: 'Green', color: '#22c55e' },
    { name: 'Red', color: '#ef4444' },
    { name: 'Gold', color: '#f59e0b' },
    { name: 'Purple', color: '#a855f7' },
    { name: 'Cyan', color: '#06b6d4' },
  ];

  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#4f46e5]" />
            Embed Configuration
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Title</label>
              <input
                type="text"
                value={config.title}
                onChange={(e) => setConfig({ ...config, title: e.target.value })}
                placeholder="{QUEUE_NAME}"
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">
                Variables: {'{QUEUE_NAME}'}, {'{PLAYERS}'}, {'{MAX_PLAYERS}'}, {'{AVG_MMR}'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Description</label>
              <textarea
                value={config.description}
                onChange={(e) => setConfig({ ...config, description: e.target.value })}
                rows={4}
                placeholder="Join the competitive ranked queue!"
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">Markdown supported: **bold** *italic* __underline__</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Color</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="color"
                  value={config.color}
                  onChange={(e) => setConfig({ ...config, color: e.target.value })}
                  className="w-16 h-10 rounded border border-[#3a3a4c] cursor-pointer"
                />
                <input
                  type="text"
                  value={config.color}
                  onChange={(e) => setConfig({ ...config, color: e.target.value })}
                  className="flex-1 bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {presets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => setConfig({ ...config, color: preset.color })}
                    className="px-3 py-1 rounded text-xs font-medium transition-colors"
                    style={{ backgroundColor: preset.color, color: 'white' }}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Thumbnail URL</label>
              <input
                type="text"
                value={config.thumbnail_url}
                onChange={(e) => setConfig({ ...config, thumbnail_url: e.target.value })}
                placeholder="https://i.imgur.com/example.png"
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">Recommended: 128×128px</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Main Image URL</label>
              <input
                type="text"
                value={config.image_url}
                onChange={(e) => setConfig({ ...config, image_url: e.target.value })}
                placeholder="https://i.imgur.com/banner.png"
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">Recommended: 800×400px</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Footer Text</label>
              <input
                type="text"
                value={config.footer_text}
                onChange={(e) => setConfig({ ...config, footer_text: e.target.value })}
                placeholder="CoreBot Matchmaking"
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>

            <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
              <label className="block text-sm font-medium text-[#EAEAEA] mb-3">Additional Buttons</label>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.show_status_button}
                    onChange={(e) => setConfig({ ...config, show_status_button: e.target.checked })}
                    className="w-4 h-4 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                  />
                  <div>
                    <span className="text-sm text-[#EAEAEA]">Show Status Button</span>
                    <p className="text-xs text-[#A0A0B0]">Display current queue status</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.show_leaderboard_button}
                    onChange={(e) => setConfig({ ...config, show_leaderboard_button: e.target.checked })}
                    className="w-4 h-4 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                  />
                  <div>
                    <span className="text-sm text-[#EAEAEA]">Show Leaderboard Button</span>
                    <p className="text-xs text-[#A0A0B0]">Link to leaderboard page (filtered by shared stats name)</p>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-[#EAEAEA]">Custom Fields</label>
                <button
                  onClick={addField}
                  disabled={config.fields.length >= 25}
                  className="px-3 py-1.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Field
                </button>
              </div>

              <div className="space-y-3">
                {config.fields.map((field, index) => (
                  <div key={index} className="bg-[#1e1e2f] rounded-lg p-3 border border-[#3a3a4c]">
                    <div className="flex items-start justify-between mb-2">
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) => updateField(index, { name: e.target.value })}
                        placeholder="Field Name"
                        className="flex-1 bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                      />
                      <button
                        onClick={() => removeField(index)}
                        className="ml-2 p-1.5 hover:bg-[#3a3a4c] rounded transition-colors text-[#ef4444]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      value={field.value}
                      onChange={(e) => updateField(index, { value: e.target.value })}
                      placeholder="Field Value"
                      rows={2}
                      className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                    />
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={field.inline}
                        onChange={(e) => updateField(index, { inline: e.target.checked })}
                        className="w-4 h-4 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                      />
                      <span className="text-xs text-[#EAEAEA]">Display inline</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="sticky top-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#EAEAEA]">Live Preview</h3>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Embed'}
            </button>
          </div>

          <div className="bg-[#36393f] rounded-lg p-4 border-l-4" style={{ borderColor: config.color }}>
            {config.thumbnail_url && (
              <div className="float-right ml-4 mb-2">
                <img
                  src={config.thumbnail_url}
                  alt="Thumbnail"
                  className="w-20 h-20 rounded object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}

            {config.title && (
              <h3 className="text-white font-semibold mb-2">{replaceVariables(config.title)}</h3>
            )}

            {config.description && (
              <p className="text-[#dcddde] text-sm mb-3 whitespace-pre-wrap">
                {replaceVariables(config.description)}
              </p>
            )}

            {config.image_url && (
              <img
                src={config.image_url}
                alt="Main"
                className="w-full rounded mb-3 max-h-64 object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}

            {config.fields.length > 0 && (
              <div className="grid gap-2 mb-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                {config.fields.map((field, index) => (
                  <div key={index} className={field.inline ? '' : 'col-span-full'}>
                    <div className="text-xs font-semibold text-white mb-1">{replaceVariables(field.name)}</div>
                    <div className="text-xs text-[#dcddde]">{replaceVariables(field.value)}</div>
                  </div>
                ))}
              </div>
            )}

            {(config.footer_text || config.show_timestamp) && (
              <div className="flex items-center gap-2 text-xs text-[#72767d] border-t border-[#4f545c] pt-2">
                {config.footer_icon_url && (
                  <img
                    src={config.footer_icon_url}
                    alt="Footer"
                    className="w-5 h-5 rounded-full"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <span>{config.footer_text}</span>
                {config.show_timestamp && config.footer_text && <span>•</span>}
                {config.show_timestamp && <span>Today at {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>}
              </div>
            )}
          </div>

          <div className="mt-3 flex gap-2 flex-wrap">
            {isTournament ? (
              <>
                <button
                  disabled
                  className="bg-[#5865f2] hover:bg-[#4752c4] text-white text-sm font-medium py-2 px-4 rounded disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Join Tournament
                </button>
                <button
                  disabled
                  className="bg-[#ed4245] hover:bg-[#c03537] text-white text-sm font-medium py-2 px-4 rounded disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Leave Tournament
                </button>
              </>
            ) : (
              <>
                <button
                  disabled
                  className="bg-[#5865f2] hover:bg-[#4752c4] text-white text-sm font-medium py-2 px-4 rounded disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Join Queue
                </button>
                <button
                  disabled
                  className="bg-[#ed4245] hover:bg-[#c03537] text-white text-sm font-medium py-2 px-4 rounded disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Leave Queue
                </button>
              </>
            )}

            {config.show_status_button && (
              <button
                disabled
                className="bg-[#4e5058] hover:bg-[#5d5f69] text-white text-sm font-medium py-2 px-4 rounded disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Status
              </button>
            )}

            {config.show_leaderboard_button && (
              <button
                disabled
                className="bg-[#4e5058] hover:bg-[#5d5f69] text-white text-sm font-medium py-2 px-4 rounded disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <BarChart3 className="w-4 h-4" />
                Leaderboard
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="mt-4 bg-[#2a2a3c] rounded-lg p-4 border border-[#3a3a4c]">
            <p className="text-xs text-[#A0A0B0] mb-2">
              <span className="font-semibold text-[#EAEAEA]">Quick Tips:</span>
            </p>
            <ul className="text-xs text-[#A0A0B0] space-y-1">
              <li>• Use variables to show dynamic queue information</li>
              <li>• Keep titles under 256 characters</li>
              <li>• Descriptions support Discord markdown</li>
              <li>• Max 25 fields per embed</li>
              <li>• Images must be publicly accessible URLs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
