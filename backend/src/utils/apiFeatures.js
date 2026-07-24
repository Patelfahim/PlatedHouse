/**
 * Reusable query builder for list endpoints: filtering, search, sorting, field
 * limiting and pagination. Works directly on top of a Mongoose Query object.
 */
class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ['page', 'sort', 'limit', 'fields', 'keyword', 'search'];
    excludedFields.forEach((field) => delete queryObj[field]);

    // Support price[gte]=10&price[lte]=100 style range filters
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
    const parsed = JSON.parse(queryStr);

    Object.keys(parsed).forEach((key) => {
      if (parsed[key] === '' || parsed[key] === undefined) delete parsed[key];
    });

    this.query = this.query.find(parsed);
    return this;
  }

  search(fields = ['name', 'description']) {
    const keyword = this.queryString.keyword || this.queryString.search;
    if (keyword) {
      const regex = new RegExp(keyword, 'i');
      const orConditions = fields.map((field) => ({ [field]: regex }));
      this.query = this.query.find({ $or: orConditions });
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortMap = {
        'price-asc': 'price',
        'price-desc': '-price',
        newest: '-createdAt',
        oldest: 'createdAt',
        'rating-desc': '-ratingsAverage',
        'best-selling': '-sold',
        'name-asc': 'name',
        'name-desc': '-name',
      };
      const sortBy = sortMap[this.queryString.sort] || this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    }
    return this;
  }

  paginate() {
    const page = Math.max(parseInt(this.queryString.page, 10) || 1, 1);
    const limit = Math.min(parseInt(this.queryString.limit, 10) || 12, 100);
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    this.pagination = { page, limit, skip };
    return this;
  }
}

module.exports = APIFeatures;
