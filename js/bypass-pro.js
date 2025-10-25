/**
 * Bypass Pro Features - For Personal Use Only
 * 
 * This script automatically grants Pro permissions and removes subscription popups
 * Add this file to manifest.json content_scripts or load it in popup.html
 */

(function() {
  'use strict';
  
  console.log('[Bypass Pro] Initializing...');
  
  // Set Pro permission in storage
  function grantProPermission() {
    const proPermissionData = {
      permissionInfo: {
        plink_id: 'pro-personal-use',
        expiration_time: 9999999999999, // Far future date
        pay_status: 0, // Already activated
        transaction_id: 'personal-use-bypass'
      },
      paid_mark: true
    };
    
    chrome.storage.local.set(proPermissionData, function() {
      if (chrome.runtime.lastError) {
        console.error('[Bypass Pro] Error setting permission:', chrome.runtime.lastError);
      } else {
        console.log('[Bypass Pro] Pro permission granted');
      }
    });
  }
  
  // Remove subscription popup flags
  function removeSubscriptionFlags() {
    const flagsToRemove = [
      'isShowNoSubscription',
      'isOneNoSubscription',
      'isShowNoActive',
      'actionCodeList'
    ];
    
    chrome.storage.local.remove(flagsToRemove, function() {
      if (chrome.runtime.lastError) {
        console.error('[Bypass Pro] Error removing flags:', chrome.runtime.lastError);
      } else {
        console.log('[Bypass Pro] Subscription popup flags removed');
      }
    });
  }
  
  // Execute bypass
  function initBypass() {
    grantProPermission();
    removeSubscriptionFlags();
    
    // Re-apply every 5 seconds to ensure it stays active
    setInterval(function() {
      grantProPermission();
      removeSubscriptionFlags();
    }, 5000);
  }
  
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBypass);
  } else {
    initBypass();
  }
  
  console.log('[Bypass Pro] Script loaded successfully');
})();
