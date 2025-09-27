import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import AppHeader from "../components/AppHeader";
import Backdrop from "../components/Backdrop";
import AppSidebar from "../components/AppSidebar";
import { useServerTheme } from "../hooks/use-server-theme";
import { useServerLanguage } from "../hooks/use-server-language";

interface LayoutContentProps {
  children: React.ReactNode;
}

const LayoutContent: React.FC<LayoutContentProps> = ({ children }) => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const userTheme = useServerTheme();
  const { isRTL } = useServerLanguage();


  return (
    <div className="min-h-screen xl:flex" dir={isRTL ? 'rtl' : 'ltr'}>
      <div>
        <AppSidebar />
        <Backdrop />
      </div>
      <div
        className={`flex-1 transition-all duration-300 ease-in-out ${
          isRTL 
            ? (isExpanded || isHovered ? "lg:mr-[290px]" : "lg:mr-[90px]")
            : (isExpanded || isHovered ? "lg:ml-[290px]" : "lg:ml-[90px]")
        } ${isMobileOpen ? (isRTL ? "mr-[290px]" : "ml-[290px]") : ""}`}
      >
        <AppHeader />
        <div className="p-6 md:p-6 max-w-full mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

interface NewAppLayoutProps {
  children: React.ReactNode;
}

const NewAppLayout: React.FC<NewAppLayoutProps> = ({ children }) => {
  return (
    <SidebarProvider>
      <LayoutContent>
        {children}
      </LayoutContent>
    </SidebarProvider>
  );
};

export default NewAppLayout; 