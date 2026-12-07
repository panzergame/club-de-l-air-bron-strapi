'use strict';

module.exports = {
  routes: require('./routes'),
  controllers: {
    wizard: require('./controllers/wizard'),
  },
  services: {
    wizard: require('./services/wizard'),
  },
};
