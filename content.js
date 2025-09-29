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

  // Flag to prevent multiple restructuring attempts
  let isRestructuring = false;
  let hasRestructured = false;

  // Function to restructure Etsy message page layout
  function restructureEtsyMessageLayout() {
    // Check if we're on an Etsy message page
    if (!window.location.href.includes("etsy.com/messages/")) {
      return;
    }

    // Prevent multiple restructuring attempts
    if (isRestructuring || hasRestructured) {
      console.log(
        "Akiva Highlighter: Skipping restructuring - already processed"
      );
      return;
    }

    console.log(
      "Akiva Highlighter: Attempting to restructure Etsy message layout"
    );

    // Wait for the page to be fully loaded and try multiple times
    let attempts = 0;
    const maxAttempts = 10;

    const tryRestructure = () => {
      attempts++;
      console.log(`Akiva Highlighter: Attempt ${attempts}/${maxAttempts}`);

      // Set restructuring flag
      isRestructuring = true;

      try {
        // Look for the main content area - try multiple selectors
        let conversationArea =
          document.querySelector('[data-test-id="conversation-area"]') ||
          document.querySelector(".conversation-area") ||
          document.querySelector(".wt-grid__item-xs-12.wt-grid__item-md-8") ||
          document.querySelector(".wt-grid__item-xs-12.wt-grid__item-md-9") ||
          document.querySelector("main") ||
          document.querySelector(".wt-grid");

        // Look for the right sidebar - try multiple selectors
        let rightSidebar =
          document.querySelector('[data-test-id="conversation-sidebar"]') ||
          document.querySelector(".conversation-sidebar") ||
          document.querySelector(".wt-grid__item-xs-12.wt-grid__item-md-4") ||
          document.querySelector(".wt-grid__item-xs-12.wt-grid__item-md-3") ||
          document.querySelector("aside") ||
          document.querySelector(".wt-grid__item:last-child");

        // If we can't find specific elements, try to find any grid layout
        if (!conversationArea || !rightSidebar) {
          const allGridItems = document.querySelectorAll(".wt-grid__item");
          console.log(
            `Akiva Highlighter: Found ${allGridItems.length} grid items`
          );

          if (allGridItems.length >= 2) {
            // Try to identify main content vs sidebar by size
            const gridItems = Array.from(allGridItems);
            const mainContent = gridItems.find(
              (item) => item.offsetWidth > 200 && item.textContent.length > 100
            );
            const sidebar = gridItems.find(
              (item) => item !== mainContent && item.offsetWidth < 400
            );

            if (mainContent) conversationArea = mainContent;
            if (sidebar) rightSidebar = sidebar;
          }
        }

        console.log(
          "Akiva Highlighter: Found conversation area:",
          !!conversationArea
        );
        console.log("Akiva Highlighter: Found right sidebar:", !!rightSidebar);

        if (!conversationArea || !rightSidebar) {
          if (attempts < maxAttempts) {
            setTimeout(tryRestructure, 1000);
          } else {
            console.log(
              "Akiva Highlighter: Could not find conversation elements after all attempts"
            );
          }
          return;
        }

        // Find user information section in right sidebar - try multiple approaches
        let userInfoSection =
          rightSidebar.querySelector('[data-test-id="user-info"]') ||
          rightSidebar.querySelector(".user-info") ||
          rightSidebar.querySelector(".wt-p-xs-4") ||
          rightSidebar.querySelector(".wt-p-xs-3") ||
          rightSidebar.querySelector(".wt-p-xs-2");

        // If no specific user info section found, use the entire right sidebar content
        if (!userInfoSection) {
          userInfoSection = rightSidebar.cloneNode(true);
          console.log(
            "Akiva Highlighter: Using entire right sidebar as user info"
          );
        }

        // Find reply box - try multiple selectors
        const replyBox =
          document.querySelector('[data-test-id="reply-textarea"]') ||
          document.querySelector(".wt-textarea") ||
          document.querySelector('textarea[placeholder*="reply" i]') ||
          document.querySelector(
            'textarea[placeholder*="Type your reply" i]'
          ) ||
          document.querySelector('textarea[placeholder*="Message" i]') ||
          document.querySelector("textarea");

        console.log(
          "Akiva Highlighter: Found user info section:",
          !!userInfoSection
        );
        console.log("Akiva Highlighter: Found reply box:", !!replyBox);

        if (userInfoSection && replyBox) {
          console.log("Akiva Highlighter: Starting layout restructuring...");

          // Create compact user info footer
          const userInfoFooter = document.createElement("div");
          userInfoFooter.className = "akiva-user-info-footer";
          userInfoFooter.style.cssText = `
                 background: #f8f9fa;
                 border-top: 1px solid #e1e5e9;
                 padding: 8px 16px;
                 margin-top: auto;
                 order: 2;
                 position: sticky;
                 bottom: 0;
                 z-index: 1000;
                 max-height: 60px;
                 overflow: hidden;
               `;

          // Create compact user info content
          const compactUserInfo = document.createElement("div");
          compactUserInfo.className = "akiva-compact-user-info";
          compactUserInfo.style.cssText = `
                 display: flex;
                 align-items: center;
                 gap: 12px;
                 font-size: 12px;
                 color: #6b7280;
               `;

          // Extract key user info elements
          const userAvatar = userInfoSection.querySelector(
            'img, [class*="avatar"], [class*="profile"]'
          );
          const userName = userInfoSection.querySelector(
            'h1, h2, h3, h4, h5, h6, [class*="name"], [class*="user"]'
          );
          const userStatus = userInfoSection.querySelector(
            '[class*="status"], [class*="note"], [class*="message"]'
          );

          // Create compact avatar
          if (userAvatar) {
            const compactAvatar = userAvatar.cloneNode(true);
            compactAvatar.style.cssText = `
                   width: 24px;
                   height: 24px;
                   border-radius: 50%;
                   object-fit: cover;
                 `;
            compactUserInfo.appendChild(compactAvatar);
          }

          // Create compact name
          if (userName) {
            const compactName = document.createElement("span");
            compactName.textContent = userName.textContent || "User";
            compactName.style.cssText = `
                   font-weight: 500;
                   color: #374151;
                 `;
            compactUserInfo.appendChild(compactName);
          }

          // Create compact status
          if (userStatus) {
            const compactStatus = document.createElement("span");
            compactStatus.textContent = userStatus.textContent || "";
            compactStatus.style.cssText = `
                   font-size: 11px;
                   color: #9ca3af;
                 `;
            compactUserInfo.appendChild(compactStatus);
          }

          userInfoFooter.appendChild(compactUserInfo);

          // Create expanded reply area
          const expandedReplyArea = document.createElement("div");
          expandedReplyArea.className = "akiva-expanded-reply";
          expandedReplyArea.style.cssText = `
            flex: 1;
            display: flex;
            flex-direction: column;
            background: white;
            border: 1px solid #e1e5e9;
            border-radius: 8px;
            margin: 16px;
            padding: 16px;
            order: 1;
            min-height: 400px;
          `;

          // Clone and enhance the reply box
          const enhancedReplyBox = replyBox.cloneNode(true);
          enhancedReplyBox.style.cssText = `
            flex: 1;
            min-height: 300px;
            resize: vertical;
            border: 1px solid #d1d5db;
            border-radius: 4px;
            padding: 12px;
            font-family: inherit;
            font-size: 14px;
            line-height: 1.5;
            background: white;
          `;

          // Add reply controls with original Etsy buttons
          const replyControls = document.createElement("div");
          replyControls.className = "akiva-reply-controls";
          replyControls.style.cssText = `
                 display: flex;
                 justify-content: space-between;
                 align-items: center;
                 margin-top: 12px;
                 padding-top: 12px;
                 border-top: 1px solid #e1e5e9;
               `;

          // Create left side controls (Upload, Discount, Quick Reply)
          const leftControls = document.createElement("div");
          leftControls.className = "akiva-left-controls";
          leftControls.style.cssText = `
                 display: flex;
                 align-items: center;
                 gap: 8px;
               `;

          // Upload Image button (recreated from original)
          const uploadBtn = document.createElement("button");
          uploadBtn.type = "button";
          uploadBtn.setAttribute(
            "aria-labelledby",
            "tooltip-label-content-894bc6e7-79e4-474e-a9af-c51d9f34861c"
          );
          uploadBtn.setAttribute("data-clg-id", "WtButton");
          uploadBtn.className =
            "wt-btn wt-btn--transparent wt-tooltip__trigger wt-btn--icon";
          uploadBtn.innerHTML = `
                 <span class="etsy-icon">
                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                     <path d="M22,22H2V2H22V22ZM4,20H20V4H4V20Z"></path>
                     <circle cx="8" cy="8" r="2"></circle>
                     <polygon points="6 18 18 18 14 10 11 15 9 13 6 18"></polygon>
                   </svg>
                 </span>
               `;

          // Quick Discount button (recreated from original)
          const discountBtn = document.createElement("button");
          discountBtn.type = "button";
          discountBtn.setAttribute("aria-haspopup", "true");
          discountBtn.setAttribute("aria-expanded", "false");
          discountBtn.setAttribute("data-wt-menu-trigger", "true");
          discountBtn.setAttribute("data-clg-id", "WtButton");
          discountBtn.className =
            "wt-btn wt-btn--transparent wt-menu__trigger wt-btn--icon";
          discountBtn.setAttribute(
            "aria-labelledby",
            "wt-tooltip-a6bbff32-857b-4718-88e3-d9ee00c1c876"
          );
          discountBtn.setAttribute(
            "aria-describedby",
            "wt-tooltip-d74b03ed-d5c7-421b-bebf-1d09f48591e8"
          );
          discountBtn.innerHTML = `
                 <span class="etsy-icon">
                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                     <path d="M18 7.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0"></path>
                     <path fill-rule="evenodd" clip-rule="evenodd" d="m12 22 10-10V2H12L2 12zm.828-18-8 8L12 19.172l8-8V4z"></path>
                   </svg>
                 </span>
               `;

          // Quick Reply button (recreated from original)
          const quickReplyBtn = document.createElement("button");
          quickReplyBtn.type = "button";
          quickReplyBtn.setAttribute(
            "data-testid",
            "inline-action-bar-quick-replies"
          );
          quickReplyBtn.setAttribute("data-clg-id", "WtButton");
          quickReplyBtn.className = "wt-btn wt-btn--transparent wt-btn--icon";
          quickReplyBtn.setAttribute(
            "aria-labelledby",
            "wt-tooltip-6e454f2f-04e0-435b-8496-6716277e7459"
          );
          quickReplyBtn.innerHTML = `
                 <span class="etsy-icon">
                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                     <path fill-rule="evenodd" clip-rule="evenodd" d="M19 21.093 12.704 17H2V4h20v13h-3zM8 11l-2 2V6H4v9h9.296L17 17.407V15h3V6H10v7z"></path>
                   </svg>
                 </span>
               `;

          // Send button (recreated from original)
          const sendBtn = document.createElement("button");
          sendBtn.type = "button";
          sendBtn.setAttribute("data-clg-id", "WtButton");
          sendBtn.className = "wt-btn wt-btn--filled wt-btn--small";
          sendBtn.innerHTML = "Send";

          // Add buttons to left controls
          leftControls.appendChild(uploadBtn);
          leftControls.appendChild(discountBtn);
          leftControls.appendChild(quickReplyBtn);

          // Add controls to reply controls
          replyControls.appendChild(leftControls);
          replyControls.appendChild(sendBtn);

          expandedReplyArea.appendChild(enhancedReplyBox);
          expandedReplyArea.appendChild(replyControls);

          // Replace the right sidebar content
          rightSidebar.innerHTML = "";
          rightSidebar.appendChild(expandedReplyArea);

          // Remove the original reply box from the main content area
          const originalReplyBox = conversationArea.querySelector(
            'textarea[placeholder*="reply" i], textarea[placeholder*="Type your reply" i]'
          );
          if (originalReplyBox) {
            // Find the parent container of the original reply box
            const originalReplyContainer = originalReplyBox.closest("div");
            if (originalReplyContainer) {
              console.log(
                "Akiva Highlighter: Removing original reply box from main content"
              );
              originalReplyContainer.remove();
            }
          }

          // Add user info footer to conversation area
          conversationArea.appendChild(userInfoFooter);

          // Add event listeners to the new reply box
          enhancedReplyBox.addEventListener("input", handleInput);

          // Add event listeners to preserve original button functionality
          // Upload button click handler
          uploadBtn.addEventListener("click", function (e) {
            console.log("Akiva Highlighter: Upload button clicked");
            // Preserve original functionality by triggering the original button if it exists
            const originalUploadBtn = document.querySelector(
              '[aria-labelledby="tooltip-label-content-894bc6e7-79e4-474e-a9af-c51d9f34861c"]'
            );
            if (originalUploadBtn) {
              originalUploadBtn.click();
            }
          });

          // Discount button click handler
          discountBtn.addEventListener("click", function (e) {
            console.log("Akiva Highlighter: Discount button clicked");
            // Preserve original functionality by triggering the original button if it exists
            const originalDiscountBtn = document.querySelector(
              '[aria-labelledby="wt-tooltip-a6bbff32-857b-4718-88e3-d9ee00c1c876"]'
            );
            if (originalDiscountBtn) {
              originalDiscountBtn.click();
            }
          });

          // Quick Reply button click handler
          quickReplyBtn.addEventListener("click", function (e) {
            console.log("Akiva Highlighter: Quick Reply button clicked");
            // Preserve original functionality by triggering the original button if it exists
            const originalQuickReplyBtn = document.querySelector(
              '[data-testid="inline-action-bar-quick-replies"]'
            );
            if (originalQuickReplyBtn) {
              originalQuickReplyBtn.click();
            }
          });

          // Send button click handler
          sendBtn.addEventListener("click", function (e) {
            console.log("Akiva Highlighter: Send button clicked");
            // Preserve original functionality by triggering the original send button if it exists
            const originalSendBtn = document.querySelector(
              'button[type="submit"], button.wt-btn--filled'
            );
            if (originalSendBtn) {
              originalSendBtn.click();
            }
          });

          console.log(
            "Akiva Highlighter: Successfully restructured Etsy message layout"
          );

          // Mark as restructured to prevent future attempts
          hasRestructured = true;
          isRestructuring = false;
        } else {
          console.log(
            "Akiva Highlighter: Missing required elements for restructuring"
          );
          console.log("User info section:", !!userInfoSection);
          console.log("Reply box:", !!replyBox);

          // Fallback: Try to apply basic styling to existing elements
          if (replyBox) {
            console.log(
              "Akiva Highlighter: Applying fallback styling to existing reply box"
            );
            replyBox.style.cssText += `
              min-height: 300px !important;
              resize: vertical !important;
              border: 2px solid #f16521 !important;
              border-radius: 8px !important;
              padding: 16px !important;
            `;
          }

          // Try alternative approach - look for any grid layout and restructure it
          const allGridItems = document.querySelectorAll(".wt-grid__item");
          if (allGridItems.length >= 2) {
            console.log(
              "Akiva Highlighter: Found grid items, attempting alternative restructuring"
            );

            // Try to find the main content area (usually the larger grid item)
            const mainContent = Array.from(allGridItems).find(
              (item) => item.offsetWidth > 200 && item.textContent.length > 100
            );

            // Try to find the sidebar (usually the smaller grid item)
            const sidebar = Array.from(allGridItems).find(
              (item) => item !== mainContent && item.offsetWidth < 400
            );

            if (mainContent && sidebar) {
              console.log(
                "Akiva Highlighter: Found main content and sidebar via grid items"
              );

              // Create a simple reply area in the sidebar
              const replyArea = document.createElement("div");
              replyArea.className = "akiva-simple-reply";
              replyArea.style.cssText = `
                background: white;
                border: 2px solid #f16521;
                border-radius: 8px;
                padding: 16px;
                margin: 16px;
                min-height: 300px;
              `;

              const textarea = document.createElement("textarea");
              textarea.placeholder = "Type your reply here...";
              textarea.style.cssText = `
                width: 100%;
                min-height: 250px;
                border: 1px solid #d1d5db;
                border-radius: 4px;
                padding: 12px;
                font-family: inherit;
                font-size: 14px;
                resize: vertical;
              `;

              const sendBtn = document.createElement("button");
              sendBtn.innerHTML = "Send";
              sendBtn.style.cssText = `
                background: #f16521;
                color: white;
                border: none;
                border-radius: 4px;
                padding: 8px 24px;
                cursor: pointer;
                margin-top: 12px;
                font-weight: 500;
              `;

              replyArea.appendChild(textarea);
              replyArea.appendChild(sendBtn);

              // Clear sidebar and add reply area
              sidebar.innerHTML = "";
              sidebar.appendChild(replyArea);

              // Add event listener
              textarea.addEventListener("input", handleInput);

              console.log(
                "Akiva Highlighter: Applied alternative restructuring"
              );

              // Mark as restructured to prevent future attempts
              hasRestructured = true;
              isRestructuring = false;
            }
          }
        }

        // Reset restructuring flag if we didn't succeed
        if (!hasRestructured) {
          isRestructuring = false;
        }
      } catch (error) {
        console.error("Akiva Highlighter: Error restructuring layout:", error);
        isRestructuring = false;
      }
    };

    // Start the restructuring process
    tryRestructure();
  }

  // Function to process the entire page
  function processPage() {
    // Highlight existing text
    highlightText(document.body);

    // Monitor input fields
    monitorInputFields();

    // Restructure Etsy message layout
    restructureEtsyMessageLayout();
  }

  // Reset flags when navigating to a new page
  function resetFlags() {
    hasRestructured = false;
    isRestructuring = false;
  }

  // Listen for page navigation
  window.addEventListener("beforeunload", resetFlags);
  window.addEventListener("popstate", resetFlags);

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
            // Only reprocess if we haven't already restructured
            if (!hasRestructured) {
              shouldReprocess = true;
            }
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
