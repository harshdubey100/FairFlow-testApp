import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../../components/Layout/Sidebar';
import { Header } from '../../components/Layout/Header';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { Award, Gift, ShoppingBag } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Rewards = () => {
  const { user } = useAuth();
  const [catalog, setCatalog] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catalogRes, historyRes] = await Promise.all([
        axios.get(`${API}/rewards/catalog`),
        axios.get(`${API}/rewards/history`)
      ]);
      setCatalog(catalogRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      console.error('Failed to fetch rewards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (rewardId, pointsRequired) => {
    if (user.points < pointsRequired) {
      toast.error('Insufficient points');
      return;
    }

    try {
      await axios.post(`${API}/rewards/redeem`, { reward_id: rewardId });
      toast.success('Reward redeemed successfully!');
      await fetchData();
      window.location.reload();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to redeem reward');
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
          <Header title="Rewards" />
          <main className="p-8">
            <p className="text-white">Loading...</p>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64 min-h-screen bg-[#09090B]">
        <Header title="Rewards" subtitle="Redeem your hard-earned points" />

        <main className="p-8">
          <div className="bg-gradient-to-br from-[#3B82F6]/10 to-[#10B981]/10 border border-[#3B82F6]/20 rounded-md p-8 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#A1A1AA] mb-2">Your Balance</p>
                <h2 className="text-5xl font-bold text-white tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {user?.points || 0}
                  <span className="text-2xl text-[#A1A1AA] ml-2">points</span>
                </h2>
              </div>
              <Award className="w-20 h-20 text-[#3B82F6]" strokeWidth={1.5} />
            </div>
          </div>

          <Tabs defaultValue="catalog" className="space-y-6">
            <TabsList className="bg-[#18181B] border border-[#27272A] p-1">
              <TabsTrigger
                data-testid="catalog-tab"
                value="catalog"
                className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Catalog
              </TabsTrigger>
              <TabsTrigger
                data-testid="history-tab"
                value="history"
                className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white"
              >
                <Gift className="w-4 h-4 mr-2" />
                History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="catalog">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catalog.map((reward) => (
                  <div
                    key={reward.id}
                    data-testid={`reward-${reward.id}`}
                    className="bg-[#18181B] border border-[#27272A] rounded-md overflow-hidden hover:border-[#3B82F6] transition-colors"
                  >
                    <div className="aspect-video bg-[#09090B] relative overflow-hidden">
                      <img
                        src={reward.image_url}
                        alt={reward.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-white mb-2">{reward.name}</h3>
                      <p className="text-sm text-[#A1A1AA] mb-4">{reward.description}</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-2xl font-bold text-[#3B82F6]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                            {reward.points_required}
                          </p>
                          <p className="text-xs text-[#71717A]">points</p>
                        </div>
                        <Button
                          data-testid={`redeem-${reward.id}`}
                          onClick={() => handleRedeem(reward.id, reward.points_required)}
                          disabled={user.points < reward.points_required}
                          className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
                        >
                          Redeem
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="history">
              <div className="space-y-3">
                {history.length === 0 ? (
                  <div className="text-center py-12">
                    <Gift className="w-16 h-16 text-[#71717A] mx-auto mb-4" />
                    <p className="text-[#A1A1AA]">No redemptions yet</p>
                  </div>
                ) : (
                  history.map((transaction) => (
                    <div
                      key={transaction.id}
                      data-testid={`transaction-${transaction.id}`}
                      className="bg-[#18181B] border border-[#27272A] rounded-md p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">Reward Redeemed</p>
                        <p className="text-xs text-[#71717A] mt-1">
                          {format(new Date(transaction.created_at), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#EF4444]">-{transaction.points_spent}</p>
                        <p className="text-xs text-[#71717A]">points</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
};