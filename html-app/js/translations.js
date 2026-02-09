const translations = {
  fr: {
    // Navigation
    title: 'Gestion des Tâches',
    addTasksBtn: '+ Ajouter des tâches',
    selectFinca: 'Sélectionner une FINCA',
    selectFincaPlaceholder: '-- Choisir une FINCA --',
    unlock: 'Déverrouiller',

    // Filter
    allEquipe: 'Tous les EQUIPE',
    allFinca: 'Tous les FINCA',
    search: 'Rechercher...',

    // Protected
    protectedMessage: 'Veuillez d\'abord sélectionner une FINCA et entrer le mot de passe',
    selectAll: 'Sélectionner tous',

    // Modals
    fincaPassword: 'Entrez le mot de passe FINCA',
    adminPassword: 'Entrez le mot de passe admin',
    password: 'Mot de passe',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    close: 'Fermer',

    // Worker Modal
    taskManagement: 'Gestion des Tâches',
    enterTask: 'Saisir une tâche',
    applyTask: 'Appliquer la tâche',
    enterHours: 'Heures réelles',
    applyHours: 'Appliquer les heures',
    downloadAll: '📥 Télécharger tout',
    downloadSelected: '📥 Télécharger sélection',

    // Table
    incorrectPassword: 'Mot de passe incorrect',
    noData: 'Aucune donnée à afficher',
    totalRows: 'Nombre total de lignes : ',
    linesPerPage: 'Lignes par page:',
    page: 'Page',
    of: 'sur',
    results: 'résultats',

    // Upload
    selectFile: 'Sélectionner un Fichier',
    uploadSuccess: 'lignes ajoutées avec succès',
    uploadError: 'Erreur lors du téléchargement',
    invalidFile: 'Veuillez sélectionner un fichier Excel (.xlsx, .xls) ou CSV',
    selectFileTitle: 'Veuillez d\'abord sélectionner une FINCA avec mot de passe',

    // Errors
    noWorkerSelected: 'Veuillez sélectionner un moins un travailleur',
    noSelectedData: 'Il n\'y a pas de données sélectionnées pour l\'export',
    exportError: 'Erreur lors de l\'export des données',

    // Previous/Next
    previous: '← Précédent',
    next: 'Suivant →',
  },
  ar: {
    // Navigation
    title: 'إدارة المهام',
    addTasksBtn: '+ إضافة مهام',
    selectFinca: 'حدد FINCA',
    selectFincaPlaceholder: '-- اختر FINCA --',
    unlock: 'فتح القفل',

    // Filter
    allEquipe: 'جميع EQUIPE',
    allFinca: 'جميع FINCA',
    search: 'بحث...',

    // Protected
    protectedMessage: 'يرجى تحديد FINCA أولاً وإدخال كلمة المرور',
    selectAll: 'حدد الكل',

    // Modals
    fincaPassword: 'أدخل كلمة المرور FINCA',
    adminPassword: 'أدخل كلمة المرور الإدارية',
    password: 'كلمة المرور',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    close: 'إغلاق',

    // Worker Modal
    taskManagement: 'إدارة المهام',
    enterTask: 'أدخل مهمة',
    applyTask: 'تطبيق المهمة',
    enterHours: 'الساعات الفعلية',
    applyHours: 'تطبيق الساعات',
    downloadAll: '📥 تحميل الكل',
    downloadSelected: '📥 تحميل المحدد',

    // Table
    incorrectPassword: 'كلمة المرور غير صحيحة',
    noData: 'لا توجد بيانات للعرض',
    totalRows: 'إجمالي الصفوف: ',
    linesPerPage: 'صفوف لكل صفحة:',
    page: 'الصفحة',
    of: 'من',
    results: 'نتائج',

    // Upload
    selectFile: 'اختر ملف',
    uploadSuccess: 'تم إضافة الصفوف بنجاح',
    uploadError: 'خطأ في التحميل',
    invalidFile: 'يرجى تحديد ملف Excel (.xlsx, .xls) أو CSV',
    selectFileTitle: 'يرجى تحديد FINCA أولاً',

    // Errors
    noWorkerSelected: 'يرجى تحديد عامل واحد على الأقل',
    noSelectedData: 'لا توجد بيانات محددة للتصدير',
    exportError: 'خطأ في تصدير البيانات',

    // Previous/Next
    previous: '← السابق',
    next: 'التالي →',
  }
};

let currentLanguage = 'fr';

function t(key) {
  return translations[currentLanguage]?.[key] || key;
}

function setLanguage(lang) {
  if (lang === 'fr' || lang === 'ar') {
    currentLanguage = lang;
  }
}

function getLanguage() {
  return currentLanguage;
}
