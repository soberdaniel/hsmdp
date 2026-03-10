import HaloseeUiFvue from "halosee-ui-fvue";
import app from '@/store/app.js';


const store=HaloseeUiFvue.store;
store.registerModule("app",app);
export default store;
