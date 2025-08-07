import React, { useState, useEffect } from 'react';
import './JobBoard.css';

const JobBoard = () => {
  const [jobs, setJobs] = useState([]);
  const [jobIds, setJobIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreJobs, setHasMoreJobs] = useState(true);
  
  const JOBS_PER_PAGE = 6;

  // Fetch job IDs on component mount
  useEffect(() => {
    fetchJobIds();
  }, []);

  const fetchJobIds = async () => {
    try {
      const response = await fetch('https://hacker-news.firebaseio.com/v0/jobstories.json');
      const ids = await response.json();
      setJobIds(ids);
      
      // Load initial jobs
      loadJobs(ids, 0);
    } catch (error) {
      console.error('Error fetching job IDs:', error);
    }
  };

  const loadJobs = async (ids, page) => {
    setLoading(true);
    
    const startIndex = page * JOBS_PER_PAGE;
    const endIndex = startIndex + JOBS_PER_PAGE;
    const pageIds = ids.slice(startIndex, endIndex);
    
    try {
      const jobPromises = pageIds.map(id => 
        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
          .then(response => response.json())
      );
      
      const newJobs = await Promise.all(jobPromises);
      const validJobs = newJobs.filter(job => job && job.title);
      
      if (page === 0) {
        setJobs(validJobs);
      } else {
        setJobs(prevJobs => [...prevJobs, ...validJobs]);
      }
      
      // Check if there are more jobs to load
      setHasMoreJobs(endIndex < ids.length);
      
    } catch (error) {
      console.error('Error fetching job details:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreJobs = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    loadJobs(jobIds, nextPage);
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const JobCard = ({ job }) => (
    <div className="job-card">
      <div className="job-header">
        {job.url ? (
          <a 
            href={job.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="job-title-link"
          >
            <h3 className="job-title">{job.title}</h3>
          </a>
        ) : (
          <h3 className="job-title">{job.title}</h3>
        )}
      </div>
      
      <div className="job-meta">
        <span className="job-poster">Posted by: {job.by}</span>
        <span className="job-date">{formatDate(job.time)}</span>
      </div>
      
      {job.text && (
        <div 
          className="job-description" 
          dangerouslySetInnerHTML={{ __html: job.text }}
        />
      )}
    </div>
  );

  return (
    <div className="job-board">
      <header className="job-board-header">
        <h1>Hacker News Job Board</h1>
        <p>Latest job postings from the Hacker News community</p>
      </header>

      <div className="jobs-container">
        {jobs.map(job => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>

      {loading && (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading jobs...</p>
        </div>
      )}

      {hasMoreJobs && !loading && (
        <div className="load-more-container">
          <button 
            className="load-more-button"
            onClick={loadMoreJobs}
          >
            Load More Jobs
          </button>
        </div>
      )}

      {!hasMoreJobs && jobs.length > 0 && (
        <div className="end-message">
          <p>No more jobs to load</p>
        </div>
      )}
    </div>
  );
};

export default JobBoard;
