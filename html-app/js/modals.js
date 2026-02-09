// Modal management
const modals = {
  // Show modal
  show(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('modalOverlay');
    if (modal && overlay) {
      modal.classList.remove('hidden');
      overlay.classList.remove('hidden');
    }
  },

  // Hide modal
  hide(modalId) {
    const modal = document.getElementById(modalId);
    const overlay = document.getElementById('modalOverlay');
    if (modal && overlay) {
      modal.classList.add('hidden');
      overlay.classList.add('hidden');
    }
  },

  // Setup close buttons
  setupCloseHandlers() {
    // Password dialog close
    const passwordDialogClose = document.getElementById('passwordDialogClose');
    const passwordCancelBtn = document.getElementById('passwordCancelBtn');
    const passwordDialog = document.getElementById('passwordDialog');

    if (passwordDialogClose) {
      passwordDialogClose.addEventListener('click', () => {
        this.hide('passwordDialog');
      });
    }

    if (passwordCancelBtn) {
      passwordCancelBtn.addEventListener('click', () => {
        this.hide('passwordDialog');
      });
    }

    // Upload password dialog close
    const uploadPasswordDialogClose = document.getElementById('uploadPasswordDialogClose');
    const uploadPasswordCancelBtn = document.getElementById('uploadPasswordCancelBtn');

    if (uploadPasswordDialogClose) {
      uploadPasswordDialogClose.addEventListener('click', () => {
        this.hide('uploadPasswordDialog');
      });
    }

    if (uploadPasswordCancelBtn) {
      uploadPasswordCancelBtn.addEventListener('click', () => {
        this.hide('uploadPasswordDialog');
      });
    }

    // Worker modal close
    const workerModalClose = document.getElementById('workerModalClose');
    const workerModalCloseBtn = document.getElementById('workerModalCloseBtn');

    if (workerModalClose) {
      workerModalClose.addEventListener('click', () => {
        this.hide('workerModal');
      });
    }

    if (workerModalCloseBtn) {
      workerModalCloseBtn.addEventListener('click', () => {
        this.hide('workerModal');
      });
    }

    // Overlay click to close
    const overlay = document.getElementById('modalOverlay');
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          // Close all open modals
          const openModals = document.querySelectorAll('.modal:not(.hidden)');
          openModals.forEach(modal => {
            modal.classList.add('hidden');
          });
          overlay.classList.add('hidden');
        }
      });
    }
  }
};
