import { CheckCircle2 } from 'lucide-react';

interface PaymentSuccessPageProps {
  onBackToHome: () => void;
}

export default function PaymentSuccessPage({ onBackToHome }: PaymentSuccessPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl p-8 text-center">
        <div className="mb-6">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">ชำระเงินสำเร็จ!</h1>
        <p className="text-gray-600 mb-8">
          คำสั่งซื้อเติมเกมของคุณได้รับการยืนยันแล้ว เงินในเกมของคุณจะถูกเครดิตเข้าบัญชี
          ของคุณภายในไม่กี่นาที
        </p>

        <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-8 text-left">
          <p className="text-sm text-gray-700">
            <strong>ขั้นตอนต่อไป:</strong>
            <br />
            ตรวจสอบบัญชีเกมของคุณในไม่กี่นาที เงินควรปรากฏขึ้นโดยอัตโนมัติ
            คุณจะได้รับการยืนยันทางอีเมลด้วย
          </p>
        </div>

        <button
          onClick={onBackToHome}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors"
        >
          กลับไปหน้าแรก
        </button>
      </div>
    </div>
  );
}
