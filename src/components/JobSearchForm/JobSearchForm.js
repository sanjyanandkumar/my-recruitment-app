// src/components/JobSearchForm/JobSearchForm.js
import React, { useState } from 'react';
import './JobSearchForm.css';

function JobSearchForm({ onSearch }) {
  const [keyword, setKeyword] = useState('');
  const [jobType, setJobType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const searchParams = {
      keyword: keyword || null, // Send null if empty to match backend @Param behavior
      jobType: jobType || null,
      experienceLevel: experienceLevel || null,
      minSalary: minSalary ? parseFloat(minSalary) : null,
      maxSalary: maxSalary ? parseFloat(maxSalary) : null,
    };
    onSearch(searchParams);
  };

  return (
    <form className="job-search-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Keyword (e.g., Java, React, Manager)"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
      />

      <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
        <option value="">Any Job Type</option>
        <option value="FULL_TIME">Full-time</option>
        <option value="PART_TIME">Part-time</option>
        <option value="CONTRACT">Contract</option>
        <option value="TEMPORARY">Temporary</option>
        <option value="INTERNSHIP">Internship</option>
        <option value="REMOTE">Remote</option>
      </select>

      <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
        <option value="">Any Experience Level</option>
        <option value="ENTRY_LEVEL">Entry-Level</option>
        <option value="MID_LEVEL">Mid-Level</option>
        <option value="SENIOR">Senior-Level</option>
      </select>

      <input
        type="number"
        placeholder="Min Salary"
        value={minSalary}
        onChange={(e) => setMinSalary(e.target.value)}
      />
      <input
        type="number"
        placeholder="Max Salary"
        value={maxSalary}
        onChange={(e) => setMaxSalary(e.target.value)}
      />

      <button type="submit">Search Jobs</button>
    </form>
  );
}

export default JobSearchForm;
