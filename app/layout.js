import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';
import BootstrapClient from '@/providers/BootstrapClient';


export const metadata = {
  title: 'PERMIS RH - Gestion des autorisations',
  description: 'Application de gestion numérique des autorisations du personnel SICMA',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        {children}
        <BootstrapClient />
      </body>
    </html>
  );
}