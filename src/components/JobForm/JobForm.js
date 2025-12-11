// src/components/JobForm/JobForm.js
import React, { useState, useEffect } from 'react';
import './JobForm.css';

const initialFormState = {
  jobTitle: '',
  description: '',
  location: '',
  jobType: '',
  experienceLevel: '',
  salaryMin: '',
  salaryMax: '',
  applicationDeadline: '',
  status: 'OPEN',
};

function JobForm({ jobToEdit, onSave, onCancel }) {
  const [formData, setFormData] = useState(initialFormState);

  // Load job data if we are editing an existing job
  useEffect(() => {
    if (jobToEdit) {
      setFormData({
        ...jobToEdit,
        status: jobToEdit.status || 'OPEN', // Ensure status is set
      });
    } else {
      setFormData(initialFormState);
    }
  }, [jobToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="job-form-container">
      <h3>{jobToEdit ? 'Edit Job Posting' : 'Create New Job Posting'}</h3>
      <form className="job-form" onSubmit={handleSubmit}>
        <label>
          Job Title:
          <input
            type="text"
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Description:
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Location:
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
          />
        </label>
        <label>
          Job Type:
          <select name="jobType" value={formData.jobType} onChange={handleChange}>
            <option value="">Select Type</option>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="REMOTE">Remote</option>
          </select>
        </label>
        <label>
          Experience Level:
          <select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange}>
            <option value="">Select Level</option>
            <option value="ENTRY_LEVEL">Entry-Level</option>
            <option value="MID_LEVEL">Mid-Level</option>
            <option value="SENIOR">Senior-Level</option>
          </select>
        </label>
        <label>
          Min Salary:
          <input
            type="number"
            name="salaryMin"
            value={formData.salaryMin}
            onChange={handleChange}
          />
        </label>
        <label>
          Max Salary:
          <input
            type="number"
            name="salaryMax"
            value={formData.salaryMax}
            onChange={handleChange}
          />
        </label>
        <label>
          Application Deadline:
          <input
            type="date"
            name="applicationDeadline"
            value={formData.applicationDeadline || ''}
            onChange={handleChange}
          />
        </label>
        {jobToEdit && (
          <label>
            Status:
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="OPEN">Open</option>
              <option value="CLOSED">Closed</option>
              <option value="DRAFT">Draft</option>
            </select>
          </label>
        )}
        <div className="form-actions">
          <button type="submit">{jobToEdit ? 'Save Changes' : 'Create Job'}</button>
          <button type="button" onClick={onCancel} className="cancel-button">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default JobForm;
