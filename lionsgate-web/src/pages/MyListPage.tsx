// My List Page

import PageLayout from '../components/PageLayout';
import { usePageTracking } from '../hooks/useAnalytics';
import '../styles/CommonPage.css';

const MyListPage: React.FC = () => {
  // Track page view
  usePageTracking('My List Screen');

  return (
    <PageLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">My List</h1>
        </div>
        
        <div className="page-content">
          <p className="page-placeholder">My List - Coming soon!</p>
        </div>
      </div>
    </PageLayout>
  );
};

export default MyListPage;

