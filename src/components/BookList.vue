<template>
  <div class="mt-4">
    <h2 class="mb-3">Books List (ISBN > 1000, Sorted & Limited to 5)</h2>
    <div v-if="loading" class="text-secondary">Loading books...</div>
    <ul v-else class="list-group">
      <li 
        v-for="book in books" 
        :key="book.id" 
        class="list-group-item d-flex justify-content-between align-items-center"
      >
        <!-- Normal Display Mode -->
        <div v-if="editingId !== book.id">
          <strong>{{ book.name }}</strong> - ISBN: {{ book.isbn }}
        </div>

        <!-- Edit Mode -->
        <div v-else class="d-flex gap-2">
          <input 
            v-model="editName" 
            type="text" 
            class="form-control form-control-sm" 
            placeholder="Book Name" 
          />
          <input 
            v-model.number="editIsbn" 
            type="number" 
            class="form-control form-control-sm" 
            placeholder="ISBN" 
          />
        </div>

        <!-- Action Buttons -->
        <div class="btn-group">
          <template v-if="editingId === book.id">
            <button @click="saveUpdate(book.id)" class="btn btn-success btn-sm">Save</button>
            <button @click="cancelEdit" class="btn btn-secondary btn-sm">Cancel</button>
          </template>
          <template v-else>
            <button @click="startEdit(book)" class="btn btn-warning btn-sm me-1">Edit</button>
            <button @click="deleteBook(book.id)" class="btn btn-danger btn-sm">Delete</button>
          </template>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import db from '../firebase/init';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';

const books = ref([]);
const loading = ref(true);
const editingId = ref(null);
const editName = ref('');
const editIsbn = ref(null);

// Fetch data using where, orderBy, and limit
const fetchBooks = async () => {
  loading.value = true;
  try {
    const q = query(
      collection(db, 'books'),
      where('isbn', '>', 1000),
      orderBy('isbn', 'asc'),
      limit(5)
    );
    const querySnapshot = await getDocs(q);
    const booksArray = [];
    querySnapshot.forEach((docSnap) => {
      booksArray.push({ id: docSnap.id, ...docSnap.data() });
    });
    books.value = booksArray;
  } catch (error) {
    console.error('Error fetching books: ', error);
  } finally {
    loading.value = false;
  }
};

// Start editing mode
const startEdit = (book) => {
  editingId.value = book.id;
  editName.value = book.name;
  editIsbn.value = book.isbn;
};

// Cancel editing
const cancelEdit = () => {
  editingId.value = null;
  editName.value = '';
  editIsbn.value = null;
};

// Save updates (Update)
const saveUpdate = async (id) => {
  try {
    const bookRef = doc(db, 'books', id);
    await updateDoc(bookRef, {
      name: editName.value,
      isbn: Number(editIsbn.value)
    });
    editingId.value = null;
    alert('Book updated successfully!');
    await fetchBooks();
  } catch (error) {
    console.error('Error updating book: ', error);
  }
};

// Delete data (Delete)
const deleteBook = async (id) => {
  if (confirm('Are you sure you want to delete this book?')) {
    try {
      await deleteDoc(doc(db, 'books', id));
      alert('Book deleted successfully!');
      await fetchBooks();
    } catch (error) {
      console.error('Error deleting book: ', error);
    }
  }
};

// Expose fetch method to parent components
defineExpose({ fetchBooks });

onMounted(() => {
  fetchBooks();
});
</script>