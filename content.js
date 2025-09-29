// Akiva Highlighter Content Script
(function () {
  "use strict";

  const TARGET_WORD = "Akiva";
  const HIGHLIGHT_CLASS = "akiva-highlight";
  const PULSE_CLASS = "akiva-pulse";
  const DANGER_INPUT_CLASS = "akiva-danger-input";

  // Function to highlight text nodes containing the target word
  function highlightText(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      // Skip if this text node is already inside a highlighted element
      if (
        node.parentElement &&
        node.parentElement.classList.contains(HIGHLIGHT_CLASS)
      ) {
        return;
      }

      const text = node.textContent;
      const regex = new RegExp(`\\b${TARGET_WORD}\\b`, "gi");

      if (regex.test(text)) {
        const highlightedHTML = text.replace(
          regex,
          `<span class="${HIGHLIGHT_CLASS}">$&</span>`
        );
        const wrapper = document.createElement("span");
        wrapper.innerHTML = highlightedHTML;
        node.parentNode.replaceChild(wrapper, node);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // Skip script, style elements, and already highlighted elements
      if (
        node.tagName !== "SCRIPT" &&
        node.tagName !== "STYLE" &&
        !node.classList.contains(HIGHLIGHT_CLASS)
      ) {
        for (let i = 0; i < node.childNodes.length; i++) {
          highlightText(node.childNodes[i]);
        }
      }
    }
  }

  // Function to add pulsing animation to input fields
  function addPulseAnimation(input) {
    input.classList.add(PULSE_CLASS);
    input.classList.add(DANGER_INPUT_CLASS);
    setTimeout(() => {
      input.classList.remove(PULSE_CLASS);
      // Keep the danger class for persistent red border
    }, 1000);
  }

  // Function to remove danger styling when Akiva is removed
  function removeDangerStyling(input) {
    const value = input.value;
    const regex = new RegExp(`\\b${TARGET_WORD}\\b`, "gi");

    if (!regex.test(value)) {
      input.classList.remove(DANGER_INPUT_CLASS);
      // Remove any existing warning overlay
      const existingOverlay = input.parentNode.querySelector(
        ".akiva-input-warning"
      );
      if (existingOverlay) {
        existingOverlay.remove();
      }
    }
  }

  // Function to create warning overlay for input fields
  function createInputWarning(input) {
    // Remove existing warning if any
    const existingOverlay = input.parentNode.querySelector(
      ".akiva-input-warning"
    );
    if (existingOverlay) {
      existingOverlay.remove();
    }

    // Create warning overlay
    const warningOverlay = document.createElement("div");
    warningOverlay.className = "akiva-input-warning";
    warningOverlay.innerHTML = '⚠️ DANGER: "Akiva" detected!';
    warningOverlay.style.cssText = `
      position: absolute;
      top: -25px;
      left: 0;
      background: #ff0000;
      color: white;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 12px;
      font-weight: bold;
      z-index: 10000;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      pointer-events: none;
    `;

    // Make input container relative if it isn't already
    const inputContainer = input.parentNode;
    if (getComputedStyle(inputContainer).position === "static") {
      inputContainer.style.position = "relative";
    }

    inputContainer.appendChild(warningOverlay);
  }

  // Function to monitor input fields for the target word
  function monitorInputFields() {
    const inputs = document.querySelectorAll(
      'input[type="text"], input[type="search"], textarea'
    );

    inputs.forEach((input) => {
      // Remove existing listeners to avoid duplicates
      input.removeEventListener("input", handleInput);
      input.addEventListener("input", handleInput);
    });
  }

  // Handle input events
  function handleInput(event) {
    const input = event.target;
    const value = input.value;
    const regex = new RegExp(`\\b${TARGET_WORD}\\b`, "gi");

    if (regex.test(value)) {
      addPulseAnimation(input);
      createInputWarning(input);
    } else {
      removeDangerStyling(input);
    }
  }

  // Function to process the entire page
  function processPage() {
    // Highlight existing text
    highlightText(document.body);

    // Monitor input fields
    monitorInputFields();
  }

  // Initial processing
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", processPage);
  } else {
    processPage();
  }

  // Monitor for dynamically added content
  const observer = new MutationObserver((mutations) => {
    let shouldReprocess = false;

    mutations.forEach((mutation) => {
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach((node) => {
          if (
            node.nodeType === Node.ELEMENT_NODE ||
            node.nodeType === Node.TEXT_NODE
          ) {
            shouldReprocess = true;
          }
        });
      }
    });

    if (shouldReprocess) {
      // Debounce the processing
      clearTimeout(window.akivaReprocessTimeout);
      window.akivaReprocessTimeout = setTimeout(() => {
        processPage();
      }, 100);
    }
  });

  // Start observing
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Monitor for new input fields
  const inputObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const inputs = node.querySelectorAll
              ? node.querySelectorAll(
                  'input[type="text"], input[type="search"], textarea'
                )
              : [];
            inputs.forEach((input) => {
              input.addEventListener("input", handleInput);
            });

            // Also check if the node itself is an input
            if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
              node.addEventListener("input", handleInput);
            }
          }
        });
      }
    });
  });

  inputObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });
})();
