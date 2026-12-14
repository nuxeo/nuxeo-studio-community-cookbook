javascript: (function () {
  var match = location.href.match(/^(.*?)\/(?:repo\/([^\/]+)\/)?ui\/(?:#!\/)?(?:browse(\/[^?]+)|doc\/([0-9a-f-]{36})|doc\?id=([0-9a-f-]{36}))/);
  if (!match) {
    alert("Not on a Nuxeo document page");
  } else {
    var repo = match[2] || "default";
    var docRef = match[3] ? "path" + match[3] : "id/" + (match[4] || match[5]);
    var apiUrl = match[1] + "/api/v1/repo/" + repo + "/" + docRef + "?enrichers.document=acls,permissions&properties=*";
    var viewerWindow = window.open("", "_blank");

    var escapeHtml = function (value) {
      return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    };

    var renderNode = function (value, key, isIndex) {
      var html = "";
      var label = key === undefined ? "" : '<span class="' + (isIndex ? "x" : "k") + '">' + escapeHtml(key) + '</span><span class="p">: </span>';
      if (value !== null && typeof value === "object") {
        var isArray = Array.isArray(value);
        var keys = Object.keys(value);
        var open = isArray ? "[" : "{";
        var close = isArray ? "]" : "}";
        if (keys.length === 0) {
          html = '<div class="l">' + label + '<span class="p">' + open + close + "</span></div>";
        } else {
          var count = keys.length + (isArray ? (keys.length > 1 ? " items" : " item") : keys.length > 1 ? " keys" : " key");
          html =
            "<details" +
            (isArray && keys.length > 10 ? "" : " open") +
            "><summary>" +
            label +
            '<span class="p">' +
            open +
            '</span><span class="t">' +
            close +
            '</span><span class="c">' +
            count +
            '</span></summary><div class="i">';
          keys.forEach(function (childKey) {
            html += renderNode(value[childKey], childKey, isArray);
          });
          html += '</div><span class="p">' + close + "</span></details>";
        }
      } else {
        var cssClass = value === null ? "n" : typeof value === "string" ? "s" : typeof value === "number" ? "d" : "b";
        var text = typeof value === "string" ? '"' + escapeHtml(value) + '"' : escapeHtml(value);
        if (typeof value === "string" && /^https?:\/\//.test(value)) {
          text = '"<a href="' + escapeHtml(value) + '" target="_blank">' + escapeHtml(value) + '</a>"';
        }
        html = '<div class="l">' + label + '<span class="' + cssClass + '">' + text + "</span></div>";
      }
      return html;
    };

    var css =
      "body{margin:0;font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:#f6f8fa;color:#24292f}" +
      "header{position:sticky;top:0;z-index:1;background:#fff;border-bottom:1px solid #d0d7de;padding:14px 24px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;display:flex;align-items:center;gap:16px;flex-wrap:wrap;box-shadow:0 1px 3px rgba(0,0,0,.04)}" +
      "h1{font-size:18px;margin:0 0 2px;font-weight:600}.meta{color:#57606a;font-size:12px}.tag{display:inline-block;background:#ddf4ff;color:#0969da;border-radius:10px;padding:0 8px;font-weight:600;margin-right:6px}" +
      ".btns{margin-left:auto;display:flex;gap:6px}button{font:12px -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;padding:5px 12px;border:1px solid #d0d7de;border-radius:6px;background:#f6f8fa;color:#24292f;cursor:pointer}button:hover{background:#eaeef2}" +
      "main{margin:16px 24px;padding:12px 16px;background:#fff;border:1px solid #d0d7de;border-radius:6px}.i{padding-left:16px;border-left:1px solid #eaeef2;margin-left:5px}" +
      'summary{cursor:pointer;list-style:none;border-radius:3px}summary:hover{background:#f6f8fa}summary::-webkit-details-marker{display:none}summary::before{content:"\\25BE";display:inline-block;width:14px;color:#8c959f}details:not([open])>summary::before{content:"\\25B8"}' +
      ".t{display:none}details:not([open])>summary .t{display:inline}.c{color:#8c959f;font-size:11px;margin-left:8px;font-family:-apple-system,sans-serif}.l{padding-left:14px}" +
      ".k{color:#0550ae}.x{color:#8c959f}.s{color:#0a3069;word-break:break-all}.s a{color:inherit}.d{color:#953800}.b{color:#cf222e}.n{color:#8250df;font-style:italic}.p{color:#6e7781}.err{color:#cf222e;padding:24px;font-family:-apple-system,sans-serif}";

    fetch(apiUrl, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, status: response.status, data: data };
        });
      })
      .then(function (result) {
        var doc = result.data;
        var viewerDocument = viewerWindow.document;
        var body = "";
        if (result.ok) {
          body =
            "<header><div><h1>" +
            escapeHtml(doc.title || "") +
            '</h1><div class="meta"><span class="tag">' +
            escapeHtml(doc.type || "") +
            "</span>" +
            escapeHtml(doc.path || "") +
            "</div></div>" +
            '<div class="btns"><button id="ex">Expand all</button><button id="co">Collapse all</button><button id="cp">Copy JSON</button><button id="dl">Download</button></div></header>' +
            "<main>" +
            renderNode(doc) +
            "</main>";
        } else {
          body = '<div class="err">Error ' + result.status + ": " + escapeHtml(doc.message || "") + "</div>";
        }
        viewerDocument.open();
        viewerDocument.write(
          '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' +
            escapeHtml((doc.title || "Document") + " (JSON)") +
            "</title><style>" +
            css +
            "</style></head><body>" +
            body +
            "</body></html>",
        );
        viewerDocument.close();
        if (result.ok) {
          var jsonText = JSON.stringify(doc, null, 2);
          var setAll = function (isOpen) {
            [].forEach.call(viewerDocument.querySelectorAll("details"), function (detailsElement, index) {
              detailsElement.open = isOpen || index === 0;
            });
          };
          viewerDocument.getElementById("ex").onclick = function () {
            setAll(true);
          };
          viewerDocument.getElementById("co").onclick = function () {
            setAll(false);
          };
          viewerDocument.getElementById("cp").onclick = function () {
            var copyButton = this;
            viewerWindow.navigator.clipboard.writeText(jsonText).then(function () {
              copyButton.textContent = "Copied";
              setTimeout(function () {
                copyButton.textContent = "Copy JSON";
              }, 1500);
            });
          };
          viewerDocument.getElementById("dl").onclick = function () {
            var link = viewerDocument.createElement("a");
            link.href = viewerWindow.URL.createObjectURL(new viewerWindow.Blob([jsonText], { type: "application/json" }));
            link.download = (doc.title || doc.uid) + ".json";
            link.click();
          };
        }
      })
      .catch(function (error) {
        viewerWindow.document.body.textContent = "Error: " + error;
      });
  }
})();
