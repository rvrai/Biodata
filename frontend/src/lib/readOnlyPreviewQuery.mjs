export class ReadOnlyPreviewQueryBuilder {
  constructor(tableName, client) {
    this.tableName = tableName;
    this.client = client;
    this.filters = [];
    this.mutationType = 'select'; // select, insert, update, delete, upsert
    this.payload = null;
    this.orderConfig = [];
    this.isSingle = false;
  }

  select() {
    return this;
  }

  insert(payload) {
    this.mutationType = 'insert';
    this.payload = payload;
    return this;
  }

  update(payload) {
    this.mutationType = 'update';
    this.payload = payload;
    return this;
  }

  delete() {
    this.mutationType = 'delete';
    return this;
  }

  upsert(payload) {
    this.mutationType = 'upsert';
    this.payload = payload;
    return this;
  }

  eq(column, value) {
    this.filters.push({ type: 'eq', column, value });
    return this;
  }

  neq(column, value) {
    this.filters.push({ type: 'neq', column, value });
    return this;
  }

  is(column, value) {
    this.filters.push({ type: 'is', column, value });
    return this;
  }

  order(column, options = {}) {
    this.orderConfig.push({ column, ascending: options.ascending !== false });
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  async execute() {
    if (this.mutationType !== 'select') return { data: null, error: new Error('Read-only preview: connect the real content service to make changes.') };
    const tableData = this.client.getTableData(this.tableName);

    if (this.mutationType === 'select') {
      let data = [...tableData];
      for (const filter of this.filters) {
        if (filter.type === 'eq') {
          data = data.filter(row => row[filter.column] === filter.value);
        } else if (filter.type === 'neq') {
          data = data.filter(row => row[filter.column] !== filter.value);
        } else if (filter.type === 'is') {
          if (filter.value === null) {
            data = data.filter(row => row[filter.column] === null || row[filter.column] === undefined);
          } else {
            data = data.filter(row => row[filter.column] === filter.value);
          }
        }
      }

      // Apply ordering
      if (this.orderConfig.length > 0) {
        data.sort((a, b) => {
          for (const ord of this.orderConfig) {
            const { column, ascending } = ord;
            let valA = a[column];
            let valB = b[column];
            if (valA === null || valA === undefined) return ascending ? -1 : 1;
            if (valB === null || valB === undefined) return ascending ? 1 : -1;
            if (valA < valB) return ascending ? -1 : 1;
            if (valA > valB) return ascending ? 1 : -1;
          }
          return 0;
        });
      }

      if (this.isSingle) {
        return { data: data[0] || null, error: null };
      }
      return { data, error: null };
    }

    return { data: null, error: new Error('Invalid preview query') };
  }

  then(onfulfilled, onrejected) {
    return this.execute().then(onfulfilled, onrejected);
  }
}

