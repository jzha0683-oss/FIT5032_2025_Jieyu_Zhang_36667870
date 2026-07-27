<template>
  <div class="container mt-5">
    <h1 class="mb-4">Add Book</h1>
    <form @submit.prevent="addBook" class="mb-4">
      <div class="mb-3">
        <label for="isbn" class="form-label">ISBN:</label>
        <input 
          type="number" 
          id="isbn" 
          v-model.number="isbn" 
          class="form-control" 
          required 
        />
      </div>
      <div class="mb-3">
        <label for="name" class="form-label">Name:</label>
        <input 
          type="text" 
          id="name" 
          v-model="name" 
          class="form-control" 
          required 
        />
      </div>
      <button type="submit" class="btn btn-primary">Add Book</button>
    </form>

    <hr class="my-5" />

    <!-- Mount the BookList component -->
    <BookList ref="bookListRef" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import db from '../firebase/init';
import { collection, addDoc } from 'firebase/firestore';
import BookList from '../components/BookList.vue';

const isbn = ref('');
const name = ref('');
const bookListRef = ref(null);

const addBook = async () => {
  try {
    const isbnNumber = Number(isbn.value);
    if (isNaN(isbnNumber)) {
      alert('ISBN must be a valid number');
      return;
    }

    // Write to the 'books' collection in Firestore
    await addDoc(collection(db, 'books'), {
      isbn: isbnNumber,
      name: name.value
    });

    alert('Book added successfully!');
    isbn.value = '';
    name.value = '';

    // Automatically refresh the book list after adding
    if (bookListRef.value) {
      bookListRef.value.fetchBooks();
    }
  } catch (error) {
    console.error('Error adding book: ', error);
  }
};
</script>