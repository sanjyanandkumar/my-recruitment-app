// src/components/ApplicationForm/ApplicationForm.js
import React, { useState } from 'react';
import './ApplicationForm.css';

const initialFormData = {
  coverLetterText: '',
  resumeUrlOnApplication: '',
};

function ApplicationForm({ jobId, onApply, onCancel }) {
  const [formData, setFormData] = useState(initialFormData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onApply({
      ...formData,
      jobPostingId: jobId,
    });
  };

  return (
    <div className="application-form-overlay">
      <div className="application-form-container">
        <h3>Apply for Job ID: {jobId}</h3>
        <form className="application-form" onSubmit={handleSubmit}>
          <label>
            Cover Letter:
            <textarea
              name="coverLetterText"
              value={formData.coverLetterText}
              onChange={handleChange}
              rows="6"
              placeholder="Tell us why you're a great fit for this role..."
            />
          </label>
          <label>
            Resume URL:
            <input
              type="text"
              name="resumeUrlOnApplication"
              value={formData.resumeUrlOnApplication}
              onChange={handleChange}
              placeholder="Paste a link to your resume (e.g., Google Drive, Dropbox)"
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="submit-button">Submit Application</button>
            <button type="button" onClick={onCancel} className="cancel-button">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ApplicationForm;
