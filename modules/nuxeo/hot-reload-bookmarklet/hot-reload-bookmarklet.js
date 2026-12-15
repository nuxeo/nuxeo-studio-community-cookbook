javascript: (function () {
  const url = `${location.origin}/nuxeo/api/v1/automation/Service.HotReloadStudioSnapshot`;

  fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: "{}",
  })
    .then(async (response) => {
      const body = await response.text();

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${body}`);
      }

      alert("Studio snapshot reloaded successfully.");
    })
    .catch((error) => {
      alert(`Studio hot reload failed: ${error.message}`);
    });
})();
