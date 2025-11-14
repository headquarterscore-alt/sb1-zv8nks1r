import { Queue } from '../../types/queue';

interface QueueSettingsFormProps {
  queue: Partial<Queue>;
  onChange: (updates: Partial<Queue>) => void;
  activeSection: string;
}

export default function QueueSettingsForm({ queue, onChange, activeSection }: QueueSettingsFormProps) {
  if (activeSection === 'general') {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-[#EAEAEA]">General Settings</h3>

        <div>
          <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Queue Name</label>
          <input
            type="text"
            value={queue.name || ''}
            onChange={(e) => onChange({ name: e.target.value })}
            className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Results Channel ID</label>
          <input
            type="text"
            value={queue.results_channel_id || ''}
            onChange={(e) => onChange({ results_channel_id: e.target.value })}
            placeholder="Channel ID for match results"
            className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Lobby Voice Channel ID</label>
          <input
            type="text"
            value={queue.lobby_voice_channel_id || ''}
            onChange={(e) => onChange({ lobby_voice_channel_id: e.target.value })}
            placeholder="Voice channel ID for lobby"
            className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Temp Channels Category ID</label>
          <input
            type="text"
            value={queue.temp_channel_category_id || ''}
            onChange={(e) => onChange({ temp_channel_category_id: e.target.value })}
            placeholder="Category ID for temporary match channels"
            className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
          />
          <p className="text-xs text-[#A0A0B0] mt-1">Discord category where temporary voice channels will be created</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Unlocked Channel Name</label>
          <input
            type="text"
            value={queue.unlocked_channel_name || ''}
            onChange={(e) => onChange({ unlocked_channel_name: e.target.value })}
            placeholder="e.g., 🎮 Queue Open"
            className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
          />
          <p className="text-xs text-[#A0A0B0] mt-1">Channel name when queue is unlocked</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.channel_restrictions_enabled || false}
                onChange={(e) => onChange({ channel_restrictions_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Channel Restrictions</span>
            </label>
          </div>

          <div className="col-span-2">
            <label className="flex items-center gap-2 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={queue.auto_ping_enabled || false}
                onChange={(e) => onChange({ auto_ping_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Auto Ping</span>
            </label>
            {queue.auto_ping_enabled && (
              <div className="space-y-4 pl-6 border-l-2 border-[#4f46e5]">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Role ID to Ping</label>
                    <input
                      type="text"
                      value={queue.auto_ping_role_id || ''}
                      onChange={(e) => onChange({ auto_ping_role_id: e.target.value })}
                      placeholder="Discord role ID"
                      className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
                    />
                    <p className="text-xs text-[#A0A0B0] mt-1">The role to ping when queue threshold is reached</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Queue Size Threshold</label>
                    <input
                      type="number"
                      min="1"
                      value={queue.auto_ping_queue_size || 1}
                      onChange={(e) => onChange({ auto_ping_queue_size: parseInt(e.target.value) || 1 })}
                      className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
                    />
                    <p className="text-xs text-[#A0A0B0] mt-1">Number of players in queue to trigger ping</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer mb-3">
                      <input
                        type="checkbox"
                        checked={queue.auto_ping_cooldown_enabled || false}
                        onChange={(e) => onChange({ auto_ping_cooldown_enabled: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-[#EAEAEA]">Enable Ping Cooldown</span>
                    </label>
                    {queue.auto_ping_cooldown_enabled && (
                      <div>
                        <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Cooldown (minutes)</label>
                        <input
                          type="number"
                          min="1"
                          value={queue.auto_ping_cooldown_minutes || 5}
                          onChange={(e) => onChange({ auto_ping_cooldown_minutes: parseInt(e.target.value) || 5 })}
                          className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
                        />
                        <p className="text-xs text-[#A0A0B0] mt-1">Minimum time between pings to prevent spam</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer mb-3">
                      <input
                        type="checkbox"
                        checked={queue.auto_ping_delete_after_enabled || false}
                        onChange={(e) => onChange({ auto_ping_delete_after_enabled: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-[#EAEAEA]">Delete Ping After</span>
                    </label>
                    {queue.auto_ping_delete_after_enabled && (
                      <div>
                        <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Delete After (seconds)</label>
                        <input
                          type="number"
                          min="1"
                          value={queue.auto_ping_delete_after_seconds || 60}
                          onChange={(e) => onChange({ auto_ping_delete_after_seconds: parseInt(e.target.value) || 60 })}
                          className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
                        />
                        <p className="text-xs text-[#A0A0B0] mt-1">Automatically delete ping message after this time</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="col-span-2">
            <label className="flex items-center gap-2 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={queue.ready_up_enabled || false}
                onChange={(e) => onChange({ ready_up_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Ready Up Mode</span>
            </label>
            {queue.ready_up_enabled && (
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Ready Up Timer (minutes)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={queue.ready_up_timer_minutes || 5}
                  onChange={(e) => onChange({ ready_up_timer_minutes: parseInt(e.target.value) || 5 })}
                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">How long players have to ready up before being removed from queue</p>
              </div>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.lobby_voice_channel_enabled || false}
                onChange={(e) => onChange({ lobby_voice_channel_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Lobby Voice Channel</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.auto_pull_enabled || false}
                onChange={(e) => onChange({ auto_pull_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Pull Players</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.return_to_lobby || false}
                onChange={(e) => onChange({ return_to_lobby: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Return Players</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Player Name Type</label>
          <select
            value={queue.player_name_type || 'nicknames'}
            onChange={(e) => onChange({ player_name_type: e.target.value })}
            className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
          >
            <option value="nicknames">Nicknames</option>
            <option value="usernames">Usernames</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Lobby Message</label>
          <textarea
            value={queue.lobby_message || ''}
            onChange={(e) => onChange({ lobby_message: e.target.value })}
            placeholder="Instructions for players..."
            className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 h-20"
          />
        </div>
      </div>
    );
  }

  if (activeSection === 'team') {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-[#EAEAEA]">Team Setup</h3>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Team Size</label>
            <input
              type="number"
              min="1"
              value={queue.team_size || 1}
              onChange={(e) => onChange({ team_size: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Team Count</label>
            <input
              type="number"
              min="2"
              max={queue.type === 'koth' ? 2 : 4}
              value={queue.team_count || 2}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                if (queue.type === 'koth' && value > 2) {
                  onChange({ team_count: 2 });
                } else {
                  onChange({ team_count: value });
                }
              }}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
            {queue.type === 'koth' && (
              <p className="text-xs text-[#f59e0b] mt-1">KOTH queues are limited to 2 teams</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Number of Lobbies</label>
            <input
              type="number"
              min="1"
              value={queue.number_of_lobbies || 1}
              onChange={(e) => onChange({ number_of_lobbies: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Team Creation Method</label>
            <select
              value={queue.team_creation_method || 'random'}
              onChange={(e) => onChange({ team_creation_method: e.target.value })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            >
              <option value="random">Random</option>
              <option value="captains">Captains</option>
              <option value="balanced">Balanced</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Balance Teams By</label>
            <select
              value={queue.balance_teams_by || 'mmr'}
              onChange={(e) => onChange({ balance_teams_by: e.target.value })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            >
              <option value="mmr">MMR</option>
              <option value="roles">Roles</option>
              <option value="random">Random</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Draft Type</label>
            <select
              value={queue.draft_type || 'snake'}
              onChange={(e) => onChange({ draft_type: e.target.value })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            >
              <option value="snake">Snake</option>
              <option value="linear">Linear</option>
              <option value="random">Random</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Best Of</label>
            <input
              type="number"
              min="1"
              max="9"
              value={queue.best_of || 1}
              onChange={(e) => onChange({ best_of: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.rematches_enabled || false}
                onChange={(e) => onChange({ rematches_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Rematches</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.ties_enabled || false}
                onChange={(e) => onChange({ ties_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Ties</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.setup_temp_channels || false}
                onChange={(e) => onChange({ setup_temp_channels: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Temp Channels</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.voting_enabled || false}
                onChange={(e) => onChange({ voting_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Voting</span>
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'mmr') {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-[#EAEAEA]">MMR Configuration</h3>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Win MMR (avg)</label>
            <input
              type="number"
              value={queue.mmr_win_avg || 25}
              onChange={(e) => onChange({ mmr_win_avg: parseFloat(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Loss MMR (avg)</label>
            <input
              type="number"
              value={queue.mmr_loss_avg || 25}
              onChange={(e) => onChange({ mmr_loss_avg: parseFloat(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Tie MMR (avg)</label>
            <input
              type="number"
              value={queue.mmr_tie_avg || 0}
              onChange={(e) => onChange({ mmr_tie_avg: parseFloat(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">MMR Variance</label>
            <input
              type="number"
              value={queue.mmr_variance || 350}
              onChange={(e) => onChange({ mmr_variance: parseFloat(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer mt-8">
              <input
                type="checkbox"
                checked={queue.mmr_hidden || false}
                onChange={(e) => onChange({ mmr_hidden: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Hide MMR</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Min MMR</label>
            <input
              type="number"
              value={queue.mmr_min || ''}
              onChange={(e) => onChange({ mmr_min: e.target.value ? parseInt(e.target.value) : null })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Max MMR</label>
            <input
              type="number"
              value={queue.mmr_max || ''}
              onChange={(e) => onChange({ mmr_max: e.target.value ? parseInt(e.target.value) : null })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Lowest Assignable</label>
            <input
              type="number"
              value={queue.mmr_lowest_assignable || 0}
              onChange={(e) => onChange({ mmr_lowest_assignable: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Highest Assignable</label>
            <input
              type="number"
              value={queue.mmr_highest_assignable || ''}
              onChange={(e) => onChange({ mmr_highest_assignable: e.target.value ? parseInt(e.target.value) : null })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>
        </div>

        <div className="border-t border-[#3a3a4c] pt-6">
          <h4 className="text-md font-semibold text-[#EAEAEA] mb-4">MMR Decay</h4>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={queue.mmr_decay_enabled || false}
                  onChange={(e) => onChange({ mmr_decay_enabled: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-[#EAEAEA]">Enable Decay</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Decay Amount</label>
              <input
                type="number"
                value={queue.mmr_decay_amount || 0}
                onChange={(e) => onChange({ mmr_decay_amount: parseInt(e.target.value) })}
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Decay Minimum</label>
              <input
                type="number"
                value={queue.mmr_decay_minimum || 0}
                onChange={(e) => onChange({ mmr_decay_minimum: parseInt(e.target.value) })}
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Timer (seconds)</label>
              <input
                type="number"
                value={queue.mmr_decay_timer_seconds || 604800}
                onChange={(e) => onChange({ mmr_decay_timer_seconds: parseInt(e.target.value) })}
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#3a3a4c] pt-6">
          <h4 className="text-md font-semibold text-[#EAEAEA] mb-4">Multipliers & Stats</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={queue.streak_multiplier_enabled || false}
                  onChange={(e) => onChange({ streak_multiplier_enabled: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-[#EAEAEA]">Streak Multipliers</span>
              </label>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={queue.placement_multiplier_enabled || false}
                  onChange={(e) => onChange({ placement_multiplier_enabled: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-[#EAEAEA]">Placement Multipliers</span>
              </label>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={queue.monthly_stats_enabled || false}
                  onChange={(e) => onChange({ monthly_stats_enabled: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm text-[#EAEAEA]">Monthly Stats</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Stats Mode</label>
              <select
                value={queue.monthly_stats_mode || 'rolling'}
                onChange={(e) => onChange({ monthly_stats_mode: e.target.value })}
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
              >
                <option value="rolling">Rolling</option>
                <option value="calendar">Calendar</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'timers') {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-[#EAEAEA]">Timers</h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Reset Timer (seconds)</label>
            <input
              type="number"
              value={queue.reset_timer_seconds || 3600}
              onChange={(e) => onChange({ reset_timer_seconds: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Menu Timer (seconds)</label>
            <input
              type="number"
              value={queue.menu_timer_seconds || 60}
              onChange={(e) => onChange({ menu_timer_seconds: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Cleanup Timer (seconds)</label>
            <input
              type="number"
              value={queue.cleanup_timer_seconds || 300}
              onChange={(e) => onChange({ cleanup_timer_seconds: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Delay Winner Vote (seconds)</label>
            <input
              type="number"
              value={queue.delay_winner_vote_seconds || 0}
              onChange={(e) => onChange({ delay_winner_vote_seconds: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.afk_kick_enabled || false}
                onChange={(e) => onChange({ afk_kick_enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">AFK Kick</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">AFK Timer (seconds)</label>
            <input
              type="number"
              value={queue.afk_kick_timer_seconds || 300}
              onChange={(e) => onChange({ afk_kick_timer_seconds: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'anticheat') {
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-[#EAEAEA]">Anti-Cheat</h3>

        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={queue.anticheat_enabled || false}
              onChange={(e) => onChange({ anticheat_enabled: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-sm text-[#EAEAEA]">Enable Anti-Cheat</span>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Min Account Age (days)</label>
            <input
              type="number"
              value={queue.anticheat_min_account_age_days || 0}
              onChange={(e) => onChange({ anticheat_min_account_age_days: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Win/Loss Streak Threshold</label>
            <input
              type="number"
              value={queue.anticheat_streak_threshold || 5}
              onChange={(e) => onChange({ anticheat_streak_threshold: parseInt(e.target.value) })}
              className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.anticheat_track_rejoins || false}
                onChange={(e) => onChange({ anticheat_track_rejoins: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Track Rejoins</span>
            </label>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={queue.anticheat_track_incorrect_voting || false}
                onChange={(e) => onChange({ anticheat_track_incorrect_voting: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm text-[#EAEAEA]">Track Incorrect Voting</span>
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'maps') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#EAEAEA]">Voting Menu Configuration</h3>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
          <p className="text-sm text-[#A0A0B0] mb-4">
            Voting menus allow you to create custom voting, banning, or force-random selections during queue setup.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Title</label>
              <input
                type="text"
                placeholder="e.g., Map Selection, Hero Ban"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Mode</label>
                <select className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2">
                  <option value="voting">Voting</option>
                  <option value="ban">Ban</option>
                  <option value="force-random">Force Random</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Key</label>
                <input
                  type="text"
                  placeholder="e.g., map, hero"
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Options (comma-separated)</label>
              <textarea
                placeholder="Option 1, Option 2, Option 3"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 h-20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Eligible Voters</label>
                <select className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2">
                  <option value="all">All Players</option>
                  <option value="captains">Captains Only</option>
                  <option value="team">Team Members</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Team Voting</label>
                <select className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2">
                  <option value="once_for_all_teams">Once for All Teams</option>
                  <option value="once_per_team">Once Per Team</option>
                  <option value="specific_team">Specific Team</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Color</label>
                <input
                  type="text"
                  placeholder="#4f46e5"
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer mt-8">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-[#EAEAEA]">Allow Random Selection</span>
                </label>
              </div>
            </div>

            <button className="w-full px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors">
              Add Voting Menu
            </button>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
          <h4 className="text-md font-semibold text-[#EAEAEA] mb-4">Existing Voting Menus</h4>
          <div className="text-center py-8 text-[#A0A0B0] text-sm">
            No voting menus configured yet.
          </div>
        </div>
      </div>
    );
  }

  return null;
}
