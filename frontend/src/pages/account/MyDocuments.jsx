import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import AccountPageHeader from "../../components/account/AccountPageHeader";
import DocumentCard from "../../components/account/DocumentCard";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import DocumentUploader from "../../components/forms/DocumentUploader";
import {
  fetchPrivateDocumentBlob,
  getMyDocuments,
  resubmitDocument,
} from "../../services/documentService";

export default function MyDocuments() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resubmittingId, setResubmittingId] = useState(null);

  const loadDocs = useCallback(() => {
    setLoading(true);
    getMyDocuments()
      .then(setDocuments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    document.title = "My Documents | Coxora Estates";
    loadDocs();
  }, [loadDocs]);

  const handlePreview = async (id) => {
    try {
      const blob = await fetchPrivateDocumentBlob(id);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleResubmit = async (docId, file) => {
    const formData = new FormData();
    formData.append("document", file);

    try {
      setResubmittingId(docId);
      await resubmitDocument(docId, formData);
      toast.success("Document resubmitted successfully");
      loadDocs();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResubmittingId(null);
    }
  };

  return (
    <div>
      <AccountPageHeader
        title="My Verification Documents"
        subtitle="Upload, securely preview, and resubmit identity, address, or property ownership documents."
        breadcrumbLabel="Documents"
      />

      <div className="cx-container space-y-8 py-10">
        <DocumentUploader onUploaded={loadDocs} />

        {loading ? (
          <Loader label="Loading encrypted documents..." />
        ) : documents.length === 0 ? (
          <EmptyState
            title="No documents uploaded"
            description="Uploaded documents are encrypted and reviewed manually by Coxora Estates staff."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {documents.map((doc) => (
              <DocumentCard
                key={doc._id}
                doc={doc}
                onPreview={handlePreview}
                onResubmit={handleResubmit}
                resubmitting={resubmittingId === doc._id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
