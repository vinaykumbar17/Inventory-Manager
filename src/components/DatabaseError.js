import { useState } from "react";
import { auth } from "../firebase/firebase";

export function ownerRules(uid) {
  if (!/^[a-zA-Z0-9_-]+$/.test(uid) || !uid) return "";
  return `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isOwner() {
      return request.auth != null && request.auth.uid == '${uid}';
    }
    match /products/{id} { allow read, write: if isOwner(); }
    match /customers/{id} { allow read, write: if isOwner(); }
    match /bills/{id} {
      allow read, create: if isOwner();
      allow update: if isOwner()
        && request.resource.data.diff(resource.data).affectedKeys()
          .hasOnly(['items', 'totalAmount', 'revision', 'updatedAt'])
        && request.resource.data.revision == resource.data.get('revision', 0) + 1;
    }
    match /settings/shopSettings { allow get, create, update: if isOwner(); }
  }
}`;
}

export default function DatabaseError({ error, retry }) {
  const [copyStatus, setCopyStatus] = useState("");
  if (!error) return null;
  const denied = error.code === "permission-denied";
  const rules = ownerRules(auth?.currentUser?.uid);
  async function copy() {
    try {
      await navigator.clipboard.writeText(rules);
      setCopyStatus("Copied. Review the rules in Firebase before publishing.");
    } catch {
      setCopyStatus("Select the rules above and copy them manually.");
    }
  }
  return (
    <section className="database-error">
      <p role="alert">
        {error.action}:{" "}
        {denied ? "Firestore denied access for this account." : error.message}
      </p>
      {denied && rules && (
        <details>
          <summary>Set up owner access</summary>
          <p>
            Only use these rules if this account owns the shop. They give this
            account access to existing shop data. Replacing your rules can
            remove other users' access. Merge any existing rules you need.
          </p>
          <pre>{rules}</pre>
          <button type="button" onClick={copy}>
            Copy owner rules
          </button>{" "}
          <a
            href="https://console.firebase.google.com/project/inventory-manager-1e1b0/firestore/rules"
            target="_blank"
            rel="noreferrer"
          >
            Open Firestore rules
          </a>
          <p role="status">{copyStatus}</p>
          <p>
            Publish the reviewed rules in Firebase, then retry loading here.
            Submit any failed save again.
          </p>
        </details>
      )}
      {retry && (
        <button type="button" onClick={retry}>
          Retry loading
        </button>
      )}
    </section>
  );
}
