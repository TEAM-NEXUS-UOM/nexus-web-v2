import AppShell from "../../../../shared/components/layout/AppShell";
import { manufacturerPortal } from "../../portal";

import ManufacturerNotificationProvider from "../notifications/ManufacturerNotificationProvider";

function ManufacturerLayout() {
  return (
    <ManufacturerNotificationProvider>
      <AppShell portal={manufacturerPortal} />
    </ManufacturerNotificationProvider>
  );
}

export default ManufacturerLayout;