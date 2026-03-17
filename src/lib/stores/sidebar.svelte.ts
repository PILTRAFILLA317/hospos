class SidebarStore {
	collapsed = $state(false);
	mobileOpen = $state(false);

	toggleCollapsed() {
		this.collapsed = !this.collapsed;
	}

	toggleMobile() {
		this.mobileOpen = !this.mobileOpen;
	}

	closeMobile() {
		this.mobileOpen = false;
	}
}

export const sidebarStore = new SidebarStore();