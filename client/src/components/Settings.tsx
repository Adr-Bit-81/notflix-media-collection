import React, { useState, useEffect, useRef } from 'react';
import { settingsApi } from '../api';

interface Props {
  onImportComplete: () => void;
}

export default function Settings({ onImportComplete }: Props) {
  // API Key state
  const [maskedKey, setMaskedKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [keyStatus, setKeyStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [savingKey, setSavingKey] = useState(false);

  // Export state
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Import state
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    settingsApi.getApiKey().then(data => {
      setMaskedKey(data.key);
      setHasKey(data.hasKey);
    }).catch(() => {});
  }, []);

  const handleSaveKey = async () => {
    if (!newKey.trim()) return;
    setSavingKey(true);
    setKeyStatus(null);
    try {
      await settingsApi.updateApiKey(newKey.trim());
      setKeyStatus({ type: 'success', msg: 'API key updated successfully!' });
      setNewKey('');
      // Refresh masked key
      const data = await settingsApi.getApiKey();
      setMaskedKey(data.key);
      setHasKey(data.hasKey);
    } catch (err: any) {
      setKeyStatus({ type: 'error', msg: err.message || 'Failed to update API key' });
    } finally {
      setSavingKey(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    setExportStatus(null);
    try {
      await settingsApi.exportMovies();
      setExportStatus({ type: 'success', msg: 'Backup downloaded!' });
    } catch {
      setExportStatus({ type: 'error', msg: 'Failed to export. Try again.' });
    } finally {
      setExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportStatus(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const result = await settingsApi.importMovies(data);

      if (result.imported > 0) {
        setImportStatus({
          type: 'success',
          msg: `Imported ${result.imported} movie${result.imported !== 1 ? 's' : ''}${result.skipped > 0 ? `, ${result.skipped} skipped` : ''}.`,
        });
        onImportComplete();
      } else {
        setImportStatus({
          type: 'error',
          msg: `No movies imported. ${result.errors.length > 0 ? result.errors[0] : 'Check your file format.'}`,
        });
      }
    } catch (err: any) {
      setImportStatus({ type: 'error', msg: err.message || 'Invalid JSON file.' });
    } finally {
      setImporting(false);
      // Reset file input so same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="settings-page">
      <h2>⚙️ Settings</h2>

      {/* API Key Section */}
      <section className="settings-section">
        <h3>OMDB API Key</h3>
        <p className="settings-desc">
          Your API key is used to search for movies on OMDB.
          Get a free key at{' '}
          <a href="https://www.omdbapi.com/apikey.aspx" target="_blank" rel="noopener noreferrer">
            omdbapi.com
          </a>.
        </p>
        <div className="settings-current-key">
          <span className="key-label">Current key:</span>
          <code className="key-value">{hasKey ? maskedKey : 'Not set'}</code>
        </div>
        <div className="settings-key-form">
          <input
            type="text"
            className="settings-input"
            placeholder="Enter new API key"
            value={newKey}
            onChange={e => setNewKey(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSaveKey()}
          />
          <button
            className="btn btn-primary"
            onClick={handleSaveKey}
            disabled={savingKey || !newKey.trim()}
          >
            {savingKey ? 'Saving...' : 'Save Key'}
          </button>
        </div>
        {keyStatus && (
          <div className={`settings-status ${keyStatus.type}`}>{keyStatus.msg}</div>
        )}
      </section>

      {/* Export Section */}
      <section className="settings-section">
        <h3>Export Collection</h3>
        <p className="settings-desc">
          Download your entire movie collection as a JSON file for backup purposes.
        </p>
        <button
          className="btn btn-primary"
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? '⏳ Exporting...' : '📦 Download Backup'}
        </button>
        {exportStatus && (
          <div className={`settings-status ${exportStatus.type}`}>{exportStatus.msg}</div>
        )}
      </section>

      {/* Import Section */}
      <section className="settings-section">
        <h3>Import Collection</h3>
        <p className="settings-desc">
          Import movies from a previously exported JSON backup. Movies with matching IMDb IDs will be updated;
          new movies will be added.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />
        <button
          className="btn btn-primary"
          onClick={handleImportClick}
          disabled={importing}
        >
          {importing ? '⏳ Importing...' : '📥 Import JSON'}
        </button>
        {importStatus && (
          <div className={`settings-status ${importStatus.type}`}>{importStatus.msg}</div>
        )}
      </section>
    </div>
  );
}
