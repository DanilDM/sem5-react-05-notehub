import { useState } from 'react';
import {
  useQuery,
} from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';

import { fetchNotes } from '../../services/noteService';

import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import SearchBox from '../SearchBox/SearchBox';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';

import css from './App.module.css';

const PER_PAGE = 12;

export default function App() {
  // const queryClient = useQueryClient();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const debouncedSearch = useDebouncedCallback(
    (value: string) => {
      setSearch(value);
      setCurrentPage(1);
    },
    500,
  );

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['notes', currentPage, search],
    queryFn: () =>
      fetchNotes({
        page: currentPage,
        perPage: PER_PAGE,
        search,
      }),
    placeholderData: (previousData) => previousData,
  });

  // const createMutation = useMutation({
  //   mutationFn: createNote,
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ['notes'] });
  //     setIsModalOpen(false);
  //   },
  // });

  // const deleteMutation = useMutation({
  //   mutationFn: deleteNote,
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ['notes'] });
  //   },
  // });

  const handleSearch = (value: string) => {
    setSearchValue(value);
    debouncedSearch(value);
  };

  // const handleCreateNote = (note: NewNote) => {
  //   createMutation.mutate(note);
  // };

  // const handleDeleteNote = (id: string) => {
  //   deleteMutation.mutate(id);
  // };

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox
          value={searchValue}
          onSearch={handleSearch}
        />

        {data && data.totalPages > 1 && (
          <Pagination
            totalPages={data.totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        )}

        <button
          className={css.button}
          onClick={() => setIsModalOpen(true)}
        >
          Create note +
        </button>
      </header>

      {isLoading && <p>Loading notes...</p>}

      {isError && (
        <p>Something went wrong. Please try again.</p>
      )}

      {data && data.notes.length > 0 && (
        <NoteList
          notes={data.notes}
          // onDelete={handleDeleteNote}
        />
      )}

      {data && data.notes.length === 0 && (
        <p>No notes found.</p>
      )}

      {/* {deleteMutation.isError && (
        <p>Failed to delete note. Please try again.</p>
      )} */}

      {/* {createMutation.isError && (
        <p>Failed to create note. Please try again.</p>
      )} */}

      {isModalOpen && (
        <Modal onClose={() => setIsModalOpen(false)}>
          <NoteForm
            // onSubmit={handleCreateNote}
            onCancel={() => setIsModalOpen(false)}
            // isLoading={createMutation.isPending}
          />
        </Modal>
      )}
    </div>
  );
}
