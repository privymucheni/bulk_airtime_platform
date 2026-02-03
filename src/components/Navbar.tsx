import Link from 'next/link';
import AirFlowLogo from './AirFlowLogo';

export default function Navbar() {
  return (
    <nav className="w-full px-6 py-4 flex items-center justify-between">
      <Link href="/" className="hover:opacity-90 transition-opacity">
        <AirFlowLogo variant="light" size={42} showSlogan={true} />
      </Link>

      <div className="flex items-center gap-6">
        <Link
          href="/admin/login"
          className="text-gray-300 hover:text-white transition-colors font-medium"
        >
          Admin Login
        </Link>
        <Link
          href="/user/portal"
          className="px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 text-white font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300"
        >
          User Portal
        </Link>
      </div>
    </nav>
  );
}

