'use strict';

function getInfo(req, res) {
  res.status(200).json({
    data: {
      fullName: 'Nursultan Nurislam',
      group: 'SE-2538',
      variant: 2,
      resource: 'movies',
      endpoints: [
        'GET /',
        'GET /api/movies',
        'GET /api/movies/:id',
        'POST /api/movies',
        'PUT /api/movies/:id',
        'PATCH /api/movies/:id',
        'DELETE /api/movies/:id',
      ],
    },
  });
}

module.exports = { getInfo };
