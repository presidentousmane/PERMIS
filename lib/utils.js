export const calculateDuration = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const timeDiff = end.getTime() - start.getTime();
  const dayDiff = timeDiff / (1000 * 3600 * 24) + 1;
  return Math.max(0, Math.floor(dayDiff));
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('fr-FR');
};

export const getStatusBadge = (status) => {
  const statusConfig = {
    'en_attente_manager': { class: 'bg-warning text-dark', text: 'En attente manager' },
    'refusée': { class: 'bg-danger', text: 'Refusée' },
    'validée_manager': { class: 'bg-info', text: 'Validée manager' },
    'validée_rh': { class: 'bg-success', text: 'Validée RH' }
  };
  return statusConfig[status] || { class: 'bg-secondary', text: status };
};

export const generatePDF = (permission, user) => {
  // Cette fonction nécessite que jspdf soit importé dans le composant
  if (typeof window !== 'undefined' && window.jspdf) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // En-tête avec logo
    doc.setFontSize(20);
    doc.setTextColor(0, 51, 102);
    doc.text('AUTORISATION DE PERMISSION', 105, 20, null, null, 'center');
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Nom : ${user.name}`, 20, 40);
    doc.text(`Service : ${user.service}`, 20, 50);
    doc.text(`Type : ${permission.type === 'exceptionnelle' ? 'Exceptionnelle' : 'Non exceptionnelle'}`, 20, 60);
    doc.text(`Motif : ${permission.motif}`, 20, 70);
    doc.text(`Du : ${formatDate(permission.startDate)} au ${formatDate(permission.endDate)}`, 20, 80);
    doc.text(`Durée : ${permission.duration} jour(s)`, 20, 90);

    // Signatures
    doc.text('Signature Manager', 50, 120);
    doc.text('Signature RH', 150, 120);

    doc.line(50, 125, 100, 125); // Ligne signature manager
    doc.line(150, 125, 200, 125); // Ligne signature RH

    doc.save(`autorisation_${permission.id}.pdf`);
  } else {
    console.error('jsPDF non disponible');
  }
};

export const validatePermission = (permission, userData) => {
  const errors = [];

  if (permission.duration > 2) {
    errors.push('La durée maximale est de 2 jours consécutifs');
  }

  if (permission.type === 'non_exceptionnelle' && permission.duration > userData.solde) {
    errors.push('Solde insuffisant pour cette demande');
  }

  return errors;
};