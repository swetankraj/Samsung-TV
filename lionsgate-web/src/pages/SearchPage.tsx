// Search Page

import PageLayout from '../components/PageLayout';
import { usePageTracking } from '../hooks/useAnalytics';
import '../styles/CommonPage.css';

const SearchPage: React.FC = () => {
  // Track page view
  usePageTracking('Search Screen');

  return (
    <PageLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Search</h1>
        </div>
        
        <div className="page-content">
          <p className="page-placeholder">Search functionality - Coming soon!</p>
        </div>
      </div>
    </PageLayout>
  );
};

export default SearchPage;

