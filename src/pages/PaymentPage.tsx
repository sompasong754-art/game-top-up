import { useState, useEffect } from 'react';
import { CheckCircle2, Copy, Clock } from 'lucide-react';
import { supabase, Order } from '../lib/supabase';

interface PaymentPageProps {
  orderId: string;
  onComplete: () => void;
}

export default function PaymentPage({ orderId, onComplete }: PaymentPageProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        games (*),
        game_packages (*)
      `)
      .eq('id', orderId)
      .maybeSingle();

    if (!error && data) {
      setOrder(data);
    }
    setLoading(false);
  };

  const handleConfirmPayment = async () => {
    setConfirming(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const { error } = await supabase
      .from('orders')
      .update({ status: 'paid', updated_at: new Date().toISOString() })
      .eq('id', orderId);

    if (!error) {
      setTimeout(() => {
        onComplete();
      }, 1500);
    }
    setConfirming(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Order not found</p>
        </div>
      </div>
    );
  }

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=PromptPay:${order.qr_code_ref}:${order.amount}`;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5" />
              <span className="text-sm font-medium">รอการชำระเงิน</span>
            </div>
            <h1 className="text-2xl font-bold">ทำการชำระเงิน</h1>
            <p className="text-blue-100 mt-1">คำสั่งซื้อ #{order.order_number}</p>
          </div>

          <div className="p-8">
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 text-center">
                สแกน QR Code เพื่อชำระเงิน
              </h2>
              <div className="bg-white p-4 rounded-lg inline-block mx-auto block">
                <img
                  src={qrCodeUrl}
                  alt="PromptPay QR Code"
                  className="w-64 h-64 mx-auto"
                />
              </div>
              <p className="text-center text-sm text-gray-600 mt-4">
                สแกน QR Code นี้ด้วยแอปพ์ธนาคารมือถือของคุณ
              </p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">เกม</span>
                <span className="font-semibold text-gray-900">{order.games?.name}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">แพ็คเกจ</span>
                <span className="font-semibold text-gray-900">{order.game_packages?.name}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">ID ผู้เล่น</span>
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-gray-900">{order.player_id}</span>
                  <button
                    onClick={() => copyToClipboard(order.player_id)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">จำนวนเงิน</span>
                <span className="text-2xl font-bold text-blue-600">฿{order.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">เลขอ้างอิงการชำระเงิน</span>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-sm text-gray-900">{order.qr_code_ref}</span>
                  <button
                    onClick={() => copyToClipboard(order.qr_code_ref)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {copied && (
              <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm text-center">
                คัดลอกไปยังคลิปบอร์ดแล้ว!
              </div>
            )}

            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>สำคัญ:</strong> หลังจากชำระเงินแล้ว ให้คลิกปุ่ม "ยืนยันการชำระเงิน" ด้านล่าง
                นี่คือระบบสาธารณะ - การชำระเงินจะเป็นการจำลอง
              </p>
            </div>

            <button
              onClick={handleConfirmPayment}
              disabled={confirming}
              className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {confirming ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>กำลังประมวลผล...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-6 h-6" />
                  <span>ยืนยันการชำระเงิน</span>
                </>
              )}
            </button>

            <p className="text-center text-sm text-gray-500 mt-4">
              เมื่อยืนยัน แสดงว่าคุณยอมรับว่าได้ทำการชำระเงินเรียบร้อยแล้ว
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
