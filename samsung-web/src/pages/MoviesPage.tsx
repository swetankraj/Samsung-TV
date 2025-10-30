// Movies Page

import PageLayout from '../components/PageLayout';
import '../styles/CommonPage.css';

const MoviesPage: React.FC = () => {
  

  return (
    <PageLayout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Movies</h1>
        </div>
        
        <div className="page-content">
          <p className="page-placeholder">Movies page - Coming soon!</p>
        </div>
      </div>
    </PageLayout>
  );
};

export default MoviesPage;

