/* ==========================================================================
   Reception-Card Starter Script
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const statusBtn = document.getElementById("statusCheckBtn");
  const statusMessage = document.getElementById("statusMessage");

  if (statusBtn && statusMessage) {
    statusBtn.addEventListener("click", () => {
      statusMessage.textContent =
        "Reception-Card foundation is active and ready for full design implementation.";
    });
  }
});
