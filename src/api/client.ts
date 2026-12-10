import axios from 'axios';

export const artic = axios.create({
  baseURL: 'https://api.artic.edu/api/v1',
  timeout: 10_000,
});
