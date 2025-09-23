const Friend = require('../models/Friend')
const { StatusCodes } = require('http-status-codes')
const { BadRequestError, NotFoundError } = require('../errors')

const getAllFriends = async (req, res) => {
  const friends = await Friend.find({ createdBy: req.user.userId }).sort('createdAt')
    res.status(StatusCodes.OK).json({ friends, count: friends.length })
}

const getFriend = async (req, res) => {
  const {
    user: { userId },
    params: { id: friendId }
  } = req

  const friend = await Friend.findOne({
    _id: friendId,
    createdBy: userId
  })
  if (!friend) {
    throw new NotFoundError(`No friend with id: ${friendId}`)
  }
  res.status(StatusCodes.OK).json({ friend })
}

const createFriend = async (req, res) => {
  req.body.createdBy = req.user.userId
  const friend = await Friend.create(req.body)
  res.status(StatusCodes.CREATED).json({ friend })
}

const updateFriend = async (req, res) => {
  const {
    body: { name, birbName, favoriteColor },
    user: { userId },
    params: { id: friendId },
  } = req

  if (name === '' || birbName === '' || favoriteColor === '') {
    throw new BadRequestError('Name, Birb Name, or Favorite Color fields cannot be empty')
  }
  const friend = await Friend.findOneAndUpdate(
    { _id: friendId, createdBy: userId},
    req.body,
    { new: true, runValidators: true}
  )
  if (!friend) {
    throw new NotFoundError(`No friend with id: ${friendId}`)
  }
  res.status(StatusCodes.OK).json({ friend })
}

const deleteFriend = async (req, res) => {
  const {
    user: { userId },
    params: { id: friendId },
  } = req

  const friend = await Friend.findByIdAndRemove({
    _id: friendId,
    createdBy: userId
  })
  if (!friend) {
    throw new NotFoundError(`No friend with id: ${friendId}`)
  }
  res.status(StatusCodes.OK).json({ msg: 'The entry was deleted.' })
}

module.exports = {
    getAllFriends,
    getFriend,
    createFriend,
    updateFriend,
    deleteFriend
}