import { useState, useEffect } from 'react';
import { Coins, TrendingUp, Gift, Award, DollarSign, Plus, ShoppingBag, Edit, Trash2, Package } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';

interface Wallet {
  id: string;
  player_id: string;
  balance: number;
  lifetime_earned: number;
  lifetime_spent: number;
  created_at: string;
}

interface Quest {
  id: string;
  title: string;
  description: string;
  quest_type: string;
  requirement_type: string;
  requirement_value: number;
  reward_amount: number;
  is_active: boolean;
  reset_schedule: string | null;
  expires_at: string | null;
}

interface Transaction {
  id: string;
  wallet_id: string;
  transaction_type: string;
  amount: number;
  balance_after: number;
  description: string;
  created_at: string;
}

interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  itemType: 'role' | 'badge' | 'perk' | 'cosmetic';
  stock: number | null;
  totalPurchases: number;
  isAvailable: boolean;
}

export default function Economy() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [shopItems, setShopItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'wallets' | 'quests' | 'shop' | 'transactions'>('wallets');
  const { toasts, removeToast, success, error } = useToast();

  const mockShopItems: ShopItem[] = [
    { id: '1', name: 'VIP Role', description: 'Get exclusive VIP perks and access to special channels', price: 5000, icon: '👑', itemType: 'role', stock: null, totalPurchases: 47, isAvailable: true },
    { id: '2', name: 'Champion Badge', description: 'Show off your champion status with this exclusive badge', price: 3000, icon: '🏆', itemType: 'badge', stock: 100, totalPurchases: 23, isAvailable: true },
    { id: '3', name: 'Double XP Boost', description: 'Get 2x XP for 7 days', price: 1500, icon: '⚡', itemType: 'perk', stock: null, totalPurchases: 156, isAvailable: true },
    { id: '4', name: 'Custom Color', description: 'Choose your own custom name color', price: 2500, icon: '🎨', itemType: 'cosmetic', stock: null, totalPurchases: 89, isAvailable: true },
    { id: '5', name: 'Premium Queue Access', description: 'Skip the queue and join matches instantly for 30 days', price: 4000, icon: '🚀', itemType: 'perk', stock: 50, totalPurchases: 34, isAvailable: true },
    { id: '6', name: 'MVP Title', description: 'Display the MVP title next to your name', price: 6000, icon: '⭐', itemType: 'badge', stock: 25, totalPurchases: 12, isAvailable: true },
    { id: '7', name: 'Name Change', description: 'Change your display name once', price: 1000, icon: '✏️', itemType: 'perk', stock: null, totalPurchases: 203, isAvailable: true },
    { id: '8', name: 'Limited Edition Banner', description: 'Exclusive seasonal banner (Limited!)', price: 8000, icon: '🎭', itemType: 'cosmetic', stock: 10, totalPurchases: 5, isAvailable: true },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([
      loadWallets(),
      loadQuests(),
      loadTransactions(),
      loadShopItems()
    ]);
    setLoading(false);
  };

  const loadShopItems = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('shop_items')
        .select('*')
        .order('price', { ascending: false });

      if (fetchError) throw fetchError;
      setShopItems(data || []);
    } catch (err) {
      error('Failed to load shop items');
      console.error(err);
    }
  };

  const loadWallets = async () => {
    const { data } = await supabase
      .from('wallets')
      .select('*')
      .order('balance', { ascending: false });

    if (data) {
      setWallets(data);
    }
  };

  const loadQuests = async () => {
    const { data } = await supabase
      .from('quests')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setQuests(data);
    }
  };

  const loadTransactions = async () => {
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (data) {
      setTransactions(data);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US').format(amount);
  };

  const getTransactionColor = (amount: number) => {
    return amount >= 0 ? 'text-green-500' : 'text-red-500';
  };

  const getQuestTypeColor = (type: string) => {
    switch (type) {
      case 'daily':
        return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      case 'weekly':
        return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'seasonal':
        return 'bg-violet-500/20 text-violet-500 border-violet-500/30';
      case 'one_time':
        return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-500 border-gray-500/30';
    }
  };

  const getItemTypeColor = (type: string) => {
    switch (type) {
      case 'role':
        return 'bg-[#4f46e5]/20 text-[#4f46e5] border-[#4f46e5]/30';
      case 'badge':
        return 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30';
      case 'perk':
        return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
      case 'cosmetic':
        return 'bg-[#ec4899]/20 text-[#ec4899] border-[#ec4899]/30';
      default:
        return 'bg-[#64748b]/20 text-[#64748b] border-[#64748b]/30';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[#A0A0B0]">Loading economy data...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div>
        <h1 className="text-3xl font-bold text-[#EAEAEA] flex items-center gap-3">
          <Coins className="w-8 h-8 text-yellow-500" />
          Economy
        </h1>
        <p className="text-[#A0A0B0] mt-1">Manage server economy, wallets, quests, and shop</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Total Wallets</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{wallets.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Total Circulation</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">
                {formatCurrency(wallets.reduce((sum, w) => sum + w.balance, 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Active Quests</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">
                {quests.filter(q => q.is_active).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center">
              <Gift className="w-6 h-6 text-violet-500" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Total Quest Rewards</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">
                {formatCurrency(quests.reduce((sum, q) => sum + q.reward_amount, 0))}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-yellow-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-[#3a3a4c]">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('wallets')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'wallets'
                ? 'border-blue-500 text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Wallets
          </button>
          <button
            onClick={() => setActiveTab('quests')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'quests'
                ? 'border-blue-500 text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Quests
          </button>
          <button
            onClick={() => setActiveTab('shop')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'shop'
                ? 'border-blue-500 text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Shop
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'transactions'
                ? 'border-blue-500 text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Transactions
          </button>
        </div>
      </div>

      {activeTab === 'wallets' && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1e1e2f]">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Player ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Balance
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Lifetime Earned
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Lifetime Spent
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3a3a4c]">
                {wallets.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-[#A0A0B0]">
                      No wallets found
                    </td>
                  </tr>
                ) : (
                  wallets.map((wallet) => (
                    <tr key={wallet.id} className="hover:bg-[#3a3a4c]/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-[#EAEAEA] font-mono text-sm">
                          {wallet.player_id.slice(0, 12)}...
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-[#EAEAEA] font-semibold">
                          {formatCurrency(wallet.balance)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-green-500">
                          +{formatCurrency(wallet.lifetime_earned)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-red-500">
                          -{formatCurrency(wallet.lifetime_spent)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-[#A0A0B0] text-sm">
                        {new Date(wallet.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'quests' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create Quest
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quests.length === 0 ? (
              <div className="col-span-2 bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-8 text-center text-[#A0A0B0]">
                No quests found
              </div>
            ) : (
              quests.map((quest) => (
                <div
                  key={quest.id}
                  className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6 space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-[#EAEAEA]">{quest.title}</h3>
                      <p className="text-[#A0A0B0] text-sm mt-1">{quest.description}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${getQuestTypeColor(
                        quest.quest_type
                      )}`}
                    >
                      {quest.quest_type}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <div>
                      <span className="text-[#A0A0B0]">Requirement: </span>
                      <span className="text-[#EAEAEA] font-medium">
                        {quest.requirement_value} {quest.requirement_type}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#3a3a4c]">
                    <div className="flex items-center gap-2">
                      <Coins className="w-5 h-5 text-yellow-500" />
                      <span className="text-[#EAEAEA] font-semibold">
                        {formatCurrency(quest.reward_amount)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          quest.is_active ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      />
                      <span className="text-[#A0A0B0] text-sm">
                        {quest.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'shop' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => success('Create item modal would open')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Item
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              <div className="col-span-3 text-center p-12">
                <p className="text-[#A0A0B0]">Loading shop items...</p>
              </div>
            ) : (shopItems.length > 0 ? shopItems : mockShopItems).map((item) => (
              <div
                key={item.id}
                className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5 hover:border-[#4f46e5] transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Package className="w-8 h-8 text-[#4f46e5]" />
                    <div>
                      <h3 className="text-lg font-semibold text-[#EAEAEA]">{item.name}</h3>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${getItemTypeColor(item.category || item.itemType)}`}>
                        {item.category || item.itemType}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => success('Edit item modal would open')}
                      className="p-1.5 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => success('Delete item confirmation would open')}
                      className="p-1.5 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#A0A0B0] mb-4">{item.description || 'No description'}</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[#A0A0B0] text-sm">Price:</span>
                    <div className="flex items-center gap-1">
                      <Coins className="w-4 h-4 text-[#f59e0b]" />
                      <span className="text-[#EAEAEA] font-semibold">{formatCurrency(Number(item.price))}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#A0A0B0] text-sm">Stock:</span>
                    <span className="text-[#EAEAEA] font-medium">
                      {item.stock === null ? 'Unlimited' : `${item.stock} left`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#3a3a4c]">
                    <span className="text-[#A0A0B0] text-sm">Status:</span>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${item.is_available !== false ? 'bg-[#22c55e]' : 'bg-[#ef4444]'}`} />
                      <span className={`text-sm font-medium ${item.is_available !== false ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                        {item.is_available !== false ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1e1e2f]">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Balance After
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3a3a4c]">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-[#A0A0B0]">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-[#3a3a4c]/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-[#EAEAEA] font-medium capitalize">
                          {transaction.transaction_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#A0A0B0] text-sm">{transaction.description}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`font-semibold ${getTransactionColor(transaction.amount)}`}>
                          {transaction.amount >= 0 ? '+' : ''}
                          {formatCurrency(transaction.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-[#EAEAEA]">
                          {formatCurrency(transaction.balance_after)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-[#A0A0B0] text-sm">
                        {new Date(transaction.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
