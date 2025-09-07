import React, { useEffect } from "react";
import OneSignal from "react-onesignal";

function OneSignalInit() {
  useEffect(() => {
    async function initOneSignal() {
      await OneSignal.init({
        appId: "a7b66f1b-d763-421c-b1ad-12d77d35668a",
        allowLocalhostAsSecureOrigin: true, // allows testing on localhost
        notifyButton: {
          enable: true,
        },
      });

      OneSignal.showNativePrompt();
    }

    initOneSignal();
  }, []);

  return null;
}

export default OneSignalInit;
