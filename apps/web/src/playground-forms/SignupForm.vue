<template>
  <div class="wrap">
    <h2 class="h2">Signup</h2>

    <label class="field">
      <span>Email</span>
      <input data-testid="signup-email" v-model.trim="email" placeholder="name@company.com" @blur="touched.email = true" />
      <span v-if="touched.email && errors.email" class="err">{{ errors.email }}</span>
    </label>

    <label class="field">
      <span>Password</span>
      <!-- INTENTIONAL BUG: password shown as plain text (should be type="password") -->
      <input data-testid="signup-password" v-model="password" placeholder="Minimum 8 chars" @blur="touched.password = true" />
      <span v-if="touched.password && errors.password" class="err">{{ errors.password }}</span>
    </label>

    <label class="field">
      <span>Company name</span>
      <input data-testid="signup-company" v-model.trim="company" placeholder="Company" @blur="touched.company = true" />
      <span v-if="touched.company && errors.company" class="err">{{ errors.company }}</span>
    </label>

    <label class="field">
      <span>Full name</span>
      <input data-testid="signup-fullname" v-model.trim="fullName" placeholder="Full name" @blur="touched.fullName = true" />
      <span v-if="touched.fullName && errors.fullName" class="err">{{ errors.fullName }}</span>
    </label>

    <!-- INTENTIONAL BUG: button becomes enabled even if form invalid (should be disabled) -->
    <button data-testid="signup-submit"  class="btn" type="button" @click="onSubmit">
      Create account
    </button>

    <p v-if="submitted" class="ok">Account created (mock)</p>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

const email = ref('');
const password = ref('');
const company = ref('');
const fullName = ref('');
const submitted = ref(false);

const touched = reactive({
  email: false,
  password: false,
  company: false,
  fullName: false
});

function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

const errors = computed(() => {
  const e: Record<string, string> = {};

  if (!email.value) e.email = 'Email is required';
  else if (!isEmail(email.value)) e.email = 'Email format is invalid';

  if (!password.value) e.password = 'Password is required';
  else if (password.value.length < 8) e.password = 'Password must be at least 8 characters';

  if (!company.value) e.company = 'Company name is required';
  else if (company.value.length < 2) e.company = 'Company name is too short';

  if (!fullName.value) e.fullName = 'Full name is required';
  else if (fullName.value.length < 3) e.fullName = 'Full name is too short';

  return e;
});

const isValid = computed(() => Object.keys(errors.value).length === 0);

function onSubmit() {
  // mark all touched to show errors on submit attempt
  touched.email = touched.password = touched.company = touched.fullName = true;

  // INTENTIONAL UX BUG: we allow submit even if invalid (should block)
  submitted.value = true;
}
</script>

<style scoped>
.wrap { max-width: 520px; }
.h2 { margin: 0 0 12px; font-size: 16px; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.field span { font-size: 12px; opacity: 0.75; }
.field input { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.16); }
.err { font-size: 12px; color: #b00020; }
.btn { padding: 12px 14px; border-radius: 10px; border: 0; background: #111; color: #fff; cursor: pointer; }
.ok { margin: 10px 0 0; font-size: 13px; }
</style>