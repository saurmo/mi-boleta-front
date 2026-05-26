import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-7xl font-bold text-gray-200">404</h1>
      <p className="text-xl font-semibold text-gray-700 mt-4">Página no encontrada</p>
      <p className="text-gray-400 mt-2 mb-6">La página que buscas no existe o fue movida.</p>
      <Link
        href="/dashboard"
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
