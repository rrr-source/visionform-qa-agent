<template>
  <div class="wrap">
    <h2 class="h2">Contact Us</h2>

    <div class="row">
      <label class="field">
        <span>Name</span>
        <input data-testid="contact-name" v-model.trim="name" placeholder="Name" @blur="touched.name = true" />
        <span v-if="touched.name && errors.name" class="err">{{ errors.name }}</span>
      </label>

      <label class="field">
        <span>Email</span>
        <input data-testid="contact-email" v-model.trim="email" placeholder="Email" @blur="touched.email = true" />
        <span v-if="touched.email && errors.email" class="err">{{ errors.email }}</span>
      </label>
    </div>

    <div class="row">
      <label class="field">
        <span>Phone</span>
        <!-- INTENTIONAL BUG: phone accepts any chars, no validation -->
        <input data-testid="contact-phone" v-model="phone" placeholder="+1 555 ..." />
      </label>

      <label class="field">
        <span>Company</span>
        <input data-testid="contact-company" v-model.trim="company" placeholder="Company" />
      </label>
    </div>

    <label class="field">
      <span>Subject</span>
      <!-- INTENTIONAL BUG: subject max length too small (artificial UX issue) -->
      <input data-testid="contact-subject" v-model.trim="subject" maxlength="10" placeholder="Subject (max 10 chars)" @blur="touched.subject = true" />
      <span v-if="touched.subject && errors.subject" class="err">{{ errors.subject }}</span>
    </label>

    <label class="field">
      <span>Description</span>
      <textarea data-testid="contact-description" v-model.trim="description" rows="5" placeholder="Describe your request..." @blur="touched.description = true" />
      <span v-if="touched.description && errors.description" class="err">{{ errors.description }}</span>
    </label>

    <button data-testid="contact-submit" class="btn" type="button" @click="onSubmit">Send</button>
    <p v-if="sent" class="ok">Message sent (mock)</p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

const name = ref('');
const email = ref('');
const phone = ref('');
const company = ref('');
const subject = ref('');
const description = ref('');
const sent = ref(false);

const touched = reactive({
  name: false,
  email: false,
  subject: false,
  description: false
});

function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

const errors = computed(() => {
  const e: Record<string, string> = {};

  if (!name.value) e.name = 'Name is required';

  if (!email.value) e.email = 'Email is required';
  else if (!isEmail(email.value)) e.email = 'Email format is invalid';

  if (!subject.value) e.subject = 'Subject is required';

  if (!description.value) e.description = 'Description is required';
  else if (description.value.length < 10) e.description = 'Description must be at least 10 characters';

  return e;
});

function onSubmit() {
  touched.name = touched.email = touched.subject = touched.description = true;

  if (Object.keys(errors.value).length > 0) return;

  sent.value = true;
}
</script>

<style scoped>
.wrap { max-width: 720px; }
.h2 { margin: 0 0 12px; font-size: 16px; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.field span { font-size: 12px; opacity: 0.75; }
.field input, .field textarea { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.16); }
.err { font-size: 12px; color: #b00020; }
.btn { padding: 12px 14px; border-radius: 10px; border: 0; background: #111; color: #fff; cursor: pointer; }
.ok { margin: 10px 0 0; font-size: 13px; }
</style>