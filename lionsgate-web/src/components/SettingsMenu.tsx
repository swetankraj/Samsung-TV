import { useRemoteControl, RemoteKey } from "../hooks/useRemoteControl";
import "../styles/SettingsMenu.css";

interface SettingsMenuProps {
  selectedMenuItem: string;
  setSelectedMenuItem: (item: string) => void;
  onSelect?: (item: string) => void;
  hasFocus: boolean;
  onReleaseFocus?: () => void;
}

const menuItems = [
  "Profile",
  "Subscriptions",
  "Parental Control",
  "Account Status",
  "Devices",
  "Help",
  "Log out",
];

const SettingsMenu: React.FC<SettingsMenuProps> = ({
  selectedMenuItem,
  setSelectedMenuItem,
  onSelect,
  hasFocus,
  onReleaseFocus,
}) => {
  useRemoteControl((keyCode) => {
    if (!hasFocus) return false;

    const currentIndex = menuItems.indexOf(selectedMenuItem);

    switch (keyCode) {
      case RemoteKey.ARROW_UP:
        if (currentIndex > 0) {
          setSelectedMenuItem(menuItems[currentIndex - 1]);
        }
        return true;

      case RemoteKey.ARROW_DOWN:
        if (currentIndex < menuItems.length - 1) {
          setSelectedMenuItem(menuItems[currentIndex + 1]);
        }
        return true;

      case RemoteKey.ARROW_RIGHT:
        // Move focus to content area
        if (onReleaseFocus) {
          onReleaseFocus();
        }
        return true;

      case RemoteKey.ENTER:
        if (onSelect) {
          onSelect(selectedMenuItem);
        }
        return true;
    }

    return false;
  });

  const handleClick = (item: string) => {
    setSelectedMenuItem(item);
    if (onSelect) {
      onSelect(item);
    }
  };

  return (
    <div className="">
      <div className="settings-menu">
        {menuItems.map((item) => (
          <div
            key={item}
            className={`menu-item ${
              selectedMenuItem === item ? "selected-menu-item" : ""
            }`}
            onClick={() => handleClick(item)}
          >
            <h2>{item}</h2>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SettingsMenu;
