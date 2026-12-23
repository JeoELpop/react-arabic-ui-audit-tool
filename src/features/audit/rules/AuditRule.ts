import type { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';
/** Base class: one rule = one concern. Add rules by subclassing + registering. */
export abstract class AuditRule{ abstract check(doc:HtmlDocument):Issue[]; }
