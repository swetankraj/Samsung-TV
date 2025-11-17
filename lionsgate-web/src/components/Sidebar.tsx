// Sidebar Navigation Component

import '../styles/Sidebar.css';

interface SidebarProps {
  focusedIndex: number;
  activeIndex: number;
  onNavigate: (index: number) => void;
  isExpanded: boolean;
}

const menuItems = [
  { id: 'search', label: 'Search', icon: '/icons/search.svg' },
  { id: 'home', label: 'Home', icon: '/icons/home.svg' },
  { id: 'movies', label: 'Movies', icon: '/icons/movies.svg' },
  { id: 'tvshows', label: 'Series', icon: '/icons/series.svg' },
  { id: 'mylist', label: 'My List', icon: '/icons/my_list.svg' },
  { id: 'settings', label: 'Settings', icon: '/icons/settings.svg' },
];

const Sidebar: React.FC<SidebarProps> = ({
  focusedIndex,
  activeIndex,
  onNavigate,
  isExpanded,
}) => {
  return (
    <div className={`sidebar ${isExpanded ? 'sidebar-expanded' : ''}`}>
      <div className="sidebar-items">
        {menuItems.map((item, index) => (
          <div
            key={item.id}
            className={`sidebar-item ${
              isExpanded && focusedIndex === index ? 'sidebar-item-focused' : ''
            } ${
              !isExpanded && activeIndex === index ? 'sidebar-item-active' : ''
            }`}
            onClick={() => onNavigate(index)}
          >
            <img src={item.icon} alt={item.label} className="sidebar-icon" />
            <span className="sidebar-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;

