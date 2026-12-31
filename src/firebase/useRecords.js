import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export default function useRecords(path) {
  const [records, setRecords] = useState([]);
  const [attempt, setAttempt] = useState(0);
  const [readError, setReadError] = useState(null);
  const [writeError, setWriteError] = useState(null);
  useEffect(
    () =>
      onSnapshot(
        collection(db, path),
        (snapshot) => {
          setRecords(snapshot.docs.map((d) => ({ ...d.data(), id: d.id })));
          setReadError(null);
        },
        (err) =>
          setReadError({
            action: "Could not load " + path,
            code: err.code,
            message: err.message,
          }),
      ),
    [path, attempt],
  );
  function report(action, err) {
    setWriteError(
      err ? { action, code: err.code, message: err.message } : null,
    );
  }
  function retry() {
    setWriteError(null);
    setAttempt((n) => n + 1);
  }
  return { records, error: writeError || readError, report, retry, readError };
}
