import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, TrendingUp } from 'lucide-react';
import { supabase, Game, GamePackage } from '../lib/supabase';

interface TopUpPageProps {
  gameSlug: string;
  onBack: () => void;
  onProceedToPayment: (orderId: string) => void;
}

export default function TopUpPage({ gameSlug, onBack, onProceedToPayment }: TopUpPageProps) {
  const [game, setGame] = useState<Game | null>(null);
  const [packages, setPackages] = useState<GamePackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [playerId, setPlayerId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchGameAndPackages();
  }, [gameSlug]);

  const fetchGameAndPackages = async () => {
    const { data: gameData } = await supabase
      .from('games')
      .select('*')
      .eq('slug', gameSlug)
      .maybeSingle();

    if (gameData) {
      setGame(gameData);
      const { data: packagesData } = await supabase
        .from('game_packages')
        .select('*')
        .eq('game_id', gameData.id)
        .order('price');

      if (packagesData) {
        setPackages(packagesData);
      }
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage || !playerId || !email || !game) return;

    setSubmitting(true);
    const pkg = packages.find(p => p.id === selectedPackage);
    if (!pkg) return;

    const orderNumber = `ORD${Date.now()}`;
    const qrCodeRef = `QR${Date.now()}`;

    const { data, error } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        game_id: game.id,
        package_id: pkg.id,
        player_id: playerId,
        customer_email: email,
        amount: pkg.price,
        qr_code_ref: qrCodeRef,
        status: 'pending'
      })
      .select()
      .single();

    if (!error && data) {
      onProceedToPayment(data.id);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Game not found</p>
          <button onClick={onBack} className="mt-4 text-blue-600 hover:underline">
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>กลับไปเกม</span>
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
          <div className="md:flex">
            <div className="md:w-1/3">
              <img
                src={game.image_url}
                alt={game.name}
                className="w-full h-64 md:h-full object-cover"
              />
            </div>
            <div className="md:w-2/3 p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{game.name}</h1>
              <p className="text-gray-600 mb-4">{game.category}</p>
              <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
                <p className="text-sm text-gray-700">
                  <strong>หมายเหตุ:</strong> เงินจะเติมในทันทีหลังจากยืนยันการชำระเงิน
                  ตรวจสอบให้แน่ใจว่า Player ID ของคุณถูกต้อง!
                </p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center space-x-2 mb-6">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">เลือกแพ็คเกจ</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {packages.map(pkg => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPackage(pkg.id)}
                  className={`relative border-2 rounded-lg p-6 text-left transition-all ${
                    selectedPackage === pkg.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {pkg.is_popular && (
                    <div className="absolute -top-3 right-4 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                      ยอดนิยม
                    </div>
                  )}
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{pkg.name}</h3>
                    {selectedPackage === pkg.id && (
                      <CheckCircle2 className="w-6 h-6 text-blue-600" />
                    )}
                  </div>
                  <p className="text-2xl font-bold text-blue-600">฿{pkg.price.toFixed(2)}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">ข้อมูลบัญชี</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID ผู้เล่น / ID เกม
                </label>
                <input
                  type="text"
                  required
                  value={playerId}
                  onChange={(e) => setPlayerId(e.target.value)}
                  placeholder="กรอก ID ผู้เล่นของคุณ"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="mt-1 text-sm text-gray-500">
                  ตรวจสอบให้แน่ใจว่า ID ผู้เล่นถูกต้อง ID ที่ผิดจะทำให้การเติมล้มเหลว
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ที่อยู่อีเมล
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="mt-1 text-sm text-gray-500">
                  เราจะส่งการยืนยันคำสั่งซื้อไปยังอีเมลนี้
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedPackage || !playerId || !email || submitting}
            className="w-full bg-blue-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {submitting ? 'กำลังประมวลผล...' : 'ไปยังหน้าชำระเงิน'}
          </button>
        </form>
      </div>
    </div>
  );
}
